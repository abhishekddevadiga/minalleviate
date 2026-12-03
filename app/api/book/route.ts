import { NextResponse } from "next/server";
import { adFields, sanitizeBooking, leadSource, MAX_BODY_BYTES } from "@/lib/booking";
import { recordDelivery, recordLead, writeLeadFile, type Delivery } from "@/lib/leadStore";
import { clientIp, limiter } from "@/lib/rateLimit";

/**
 * Booking intake endpoint (Playbook §6.6, §8.3). Sanitization lives in
 * lib/booking.ts (pure + unit-tested); this route adds transport hardening:
 * an 8 KB body cap and best-effort in-memory rate limiting, then forwards the
 * allow-listed record to BOOKING_WEBHOOK_URL (Pabbly Connect). Before that,
 * lib/leadStore.ts keeps two copies on the server: a line in a file and a row
 * in SQLite.
 *
 * NOTE: the in-memory limiter only protects a single instance — on
 * serverless/multi-instance hosting, front this route with a WAF / edge
 * rate-limit (or a shared store like Upstash).
 */

export const runtime = "nodejs";

// 5 requests per minute per IP.
const rateLimited = limiter(5, 60_000);

/**
 * Hand the record to Pabbly, and report what happened rather than only logging
 * it - the outcome is stored alongside the lead so a missing enquiry can be
 * traced without access to Pabbly's dashboard.
 */
async function deliverToWebhook(
  id: string,
  record: Record<string, unknown>,
): Promise<Delivery> {
  const webhook = process.env.BOOKING_WEBHOOK_URL;
  if (!webhook) {
    console.info(`[book] ${id} - BOOKING_WEBHOOK_URL unset, nothing delivered`);
    return { ok: false, error: "webhook not configured" };
  }
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(record),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[book] webhook ${res.status} for ${id}`);
    return { ok: res.ok, status: res.status };
  } catch (e) {
    const reason = e instanceof Error ? e.name : "unknown";
    console.error(`[book] webhook ${reason} for ${id}`);
    return { ok: false, error: reason };
  }
}

/**
 * The page the form was sent from, with no query. Every form posts from the
 * page it sits on, and Referrer-Policy strict-origin-when-cross-origin keeps
 * the full URL for a same-origin request. Through the Worker the host is the
 * main domain, the one the ads link to. Null when a browser or a privacy tool
 * strips the header.
 */
function formPage(req: Request): URL | null {
  try {
    const url = new URL(req.headers.get("referer") ?? "");
    url.search = "";
    url.hash = "";
    return url;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  if (rateLimited(clientIp(req))) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again shortly." },
      { status: 429 }
    );
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Payload too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const result = sanitizeBooking(body);
  if (result.status === "drop") {
    // Logged, never returned. A bot learns nothing; we can answer "why did my
    // test vanish?" without reading the rules and guessing.
    console.info(`[book] dropped (${result.reason})`);
    return NextResponse.json({ ok: true, id: "ok" }); // honeypot — pretend success
  }
  if (result.status === "invalid") {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  const id =
    "APC-" +
    Date.now().toString(36).toUpperCase() +
    "-" +
    Math.random().toString(36).slice(2, 6).toUpperCase();
  // Attribution is also spread onto the top level: Pabbly's field picker maps
  // flat keys (utm_source, gclid, keyword, ...) far more reliably than nested
  // ones, and the old CF7 posts it replaced were flat. The nested object stays
  // so any step already mapped to attribution.* keeps working. Spread first so
  // a lead field can never be overwritten by an attribution key.
  //
  // landing_page is Zoho's "Page Url": the page of the form, in both places.
  // The browser's own landing_page is the first page it ever saw on the site,
  // which can be weeks old, so it moves to first_page.
  const attribution = result.record.attribution;
  const page = formPage(req);
  const pageUrl = page?.href.slice(0, 255) ?? (attribution.landing_page ?? "").split("?")[0];
  const source = leadSource(attribution);
  const record = {
    ...attribution,
    ...adFields(attribution, source),
    landing_page: pageUrl,
    first_page: attribution.landing_page ?? "",
    id,
    received_at: new Date().toISOString(),
    lead_source: source,
    ...result.record,
    attribution: { ...attribution, landing_page: pageUrl },
  };

  // Copies first, CRM second: the client asked that every lead be saved
  // before the hand-off, "no matter what". Neither copy needs the network.
  // The database row is the copy the team reads on /admin/leads/, and Pabbly's
  // result goes on that row afterwards, so "did this lead reach the CRM?" has
  // an answer outside Pabbly's dashboard.
  //
  // No failure here reaches the patient. They filled in a form correctly; a
  // broken webhook or an unreachable database is ours to fix, not theirs to
  // retry, and a second submission would only double up in the CRM.
  await writeLeadFile(record);
  const stored = await recordLead(record, page?.pathname ?? "");
  const delivery = await deliverToWebhook(id, record);
  if (stored) await recordDelivery(id, delivery);

  return NextResponse.json({ ok: true, id });
}
