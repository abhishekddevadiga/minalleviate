// Pure booking sanitization — no framework deps, so it's unit-testable in
// isolation. The API route (app/api/book/route.ts) wraps this with transport
// concerns (size cap, rate limit, id, webhook delivery).

import {
  DIAL_CODES,
  DEFAULT_DIAL,
  stripDialCode,
  phoneProblem,
} from "@/data/dialCodes";

export const MAX_BODY_BYTES = 8 * 1024;

const str = (v: unknown, max: number): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const ATTRIBUTION_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "gclid", "fbclid", "fbp", "fbc", "first_seen", "last_touch",
  "landing_page", "referrer",
  // Google Ads ValueTrack, mirroring lib/attribution.ts. This list is an
  // allow-list, so a key missing here is a key silently dropped before it ever
  // reaches the CRM — the two lists have to move together.
  "gbraid", "wbraid", "gad_source", "gad_campaignid",
  "campaign_id", "campaign", "ad_campaign_name", "ad_group_name", "adgroup",
  "ad_grp_id", "adgroupid", "ad_group_id", "ad_id", "creative",
  "ad_network", "network", "click_type", "clicktype", "device_type", "device",
  "keyword", "keyword_id", "targetid", "matchtype",
] as const;

const ZOHO_FIELD_MAX = 255;

export function pickAttribution(v: unknown): Record<string, string> {
  if (!v || typeof v !== "object") return {};
  const src = v as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const k of ATTRIBUTION_KEYS) {
    // 255 is Zoho's single-line field limit. One value over it and Zoho
    // rejects the whole lead, not just the field - a long ad landing URL
    // (landing_page -> Page Url) is the realistic way to hit it.
    const val = str(src[k], ZOHO_FIELD_MAX);
    if (val) out[k] = val;
  }
  return out;
}

/**
 * Zoho's Lead Source is a closed picklist, so the raw utm_source ("ig", "fb")
 * can't be written into it. Map attribution onto the picklist values the CRM
 * already uses. Click IDs win over utm_source because ad platforms set them
 * even when a campaign's UTMs are missing or mistyped.
 */
export function leadSource(a: Record<string, string>): string {
  const src = (a.utm_source || "").toLowerCase();
  if (a.gclid || a.gbraid || a.wbraid || a.gad_source || a.gad_campaignid || /google|adwords|gads/.test(src)) return "Google";
  if (/^(ig|insta)/.test(src)) return "Instagram";
  if (a.fbclid || /^(fb|facebook|meta)/.test(src)) return "Facebook";
  return "Website";
}

/**
 * The ad fields the CRM wants, one value each, whichever platform sent the
 * click. Every key is always present, blank when unknown, so each one shows
 * up in Pabbly's sample request and can be mapped to Zoho.
 *
 * Meta has no ad-group, ad or keyword parameters of its own. Its ad links
 * carry the names in the UTM fields instead, filled in by Meta at each click:
 * utm_campaign={{campaign.name}}&utm_term={{adset.name}}&utm_content={{ad.name}}.
 *
 * Google's ValueTrack gives IDs only. The names come from custom parameters on
 * the campaign and ad group (ad_campaign_name, ad_group_name), as on the old
 * WordPress ads. A search ad has no name, so its ID ({creative}) stands in.
 * An ID also stands in for a missing campaign or ad group name: something to
 * look up beats a blank.
 */
export function adFields(a: Record<string, string>, source: string) {
  const meta = source === "Facebook" || source === "Instagram";
  return {
    ad_campaign_name:
      (meta
        ? a.utm_campaign || a.ad_campaign_name || a.campaign
        : a.ad_campaign_name || a.campaign || a.utm_campaign) ||
      a.campaign_id ||
      a.gad_campaignid ||
      "",
    ad_group_name:
      a.ad_group_name ||
      a.adgroup ||
      (meta ? a.utm_term : "") ||
      a.ad_grp_id ||
      a.adgroupid ||
      a.ad_group_id ||
      "",
    ad_grp_id: a.ad_grp_id || a.adgroupid || a.ad_group_id || "",
    ad_name: a.utm_content || a.ad_id || a.creative || "",
    ad_id: a.ad_id || a.creative || "",
    keyword: a.keyword || (meta ? "" : a.utm_term) || "",
    keyword_id: a.keyword_id || a.targetid || "",
    click_type: a.click_type || a.clicktype || "",
    device_type: a.device_type || a.device || "",
    ad_network: a.ad_network || a.network || "",
  };
}

/**
 * One spelling per clinic, the one Zoho uses. The campaign pages copied from
 * WordPress print "Sadashiva Nagar", and the label stays as printed.
 */
const canonicalBranch = (s: string) => (/^sadashiva?\s*nagar$/i.test(s) ? "Sadashivanagar" : s);

export type SanitizedBooking = {
  source: string;
  name: string;
  /** E.164 dial code, e.g. "+91". Always present; defaults to India. */
  dialCode: string;
  phone: string;
  email: string;
  condition: string;
  location: string;
  doctor: string;
  date: string;
  time: string;
  duration: string;
  scans: string;
  notes: string;
  attribution: Record<string, string>;
};

export type BookingResult =
  // Honeypot/bot-content tripped - silently accept, forward nothing. `reason`
  // is for our logs only and never reaches the caller: telling a bot which rule
  // caught it is telling it how to get past. It exists because the rules cannot
  // tell a spammer from a colleague testing with "Test 123", and without it a
  // dropped submission is indistinguishable from one that was never sent.
  | { status: "drop"; reason: string }
  | { status: "invalid"; error: string }
  | { status: "ok"; record: SanitizedBooking };

// Bot-content signals seen in the CRM junk (Cyrillic ~40%, BBCode/HTML link
// spam ~38%, gambling handles like "777bet_vuOr" ~22%). Only the notes are
// checked now, not the name (see sanitizeBooking). Matches are dropped
// silently like the honeypot — bots get a fake 200 and no signal to adapt.
// ponytail: Cyrillic is the only non-Latin script named in the data; add
// ranges (Han/Arabic/…) here if other scripts start showing up.
const CYRILLIC = /[Ѐ-ӿ]/;
const HTML_TAG = /<[a-z/][^>]*>/i;
const BBCODE = /\[\/?(url|link|img|b|i)\b/i;

/**
 * Dial code + national number. The per-country digit lengths and the paste
 * handling live in data/dialCodes.ts so the form and this validator share one
 * source of truth.
 *
 * A code not in the list falls back to +91.
 */
function normalizeDialCode(raw: string): string {
  const t = raw.trim();
  return DIAL_CODES.some((d) => d.code === t) ? t : DEFAULT_DIAL;
}


/**
 * The clinics are in Bangalore and appointments are kept in IST, so "today"
 * has to be Bangalore's today — not the host's. Netlify runs functions in UTC,
 * which is 5h30m behind: between 00:00 and 05:30 IST the server still thinks
 * it is yesterday, and a same-day booking made at 1am would be judged against
 * the wrong date. en-CA formats as YYYY-MM-DD, the one layout that compares
 * correctly with a plain string <.
 */
const CLINIC_TZ = "Asia/Kolkata";

export function clinicToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** True for a real YYYY-MM-DD. Rejects both junk and impossible days (02-31). */
function isIsoDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/**
 * Validates + strictly allow-lists an inbound booking body. Arbitrary client
 * fields are never carried through; every string is length-capped.
 *
 * `now` is injectable so the date rules can be tested without freezing a clock.
 */
export function sanitizeBooking(body: unknown, now: Date = new Date()): BookingResult {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  // Honeypot: real users never fill a hidden "company" field.
  if (str(b.company, 100)) return { status: "drop", reason: "honeypot" };

  const name = str(b.name, 80);
  const notes = str(b.notes, 500);

  // Content-spam signals in the notes → silent drop (same as honeypot): a real
  // note has no Cyrillic, no HTML/BBCode and at most one URL. The name is
  // never checked: any name goes through, typos and marks included, so a
  // real contact is never lost (the client, 2 Nov 2026). Rules on the name
  // dropped real leads in silence, as if they were sent.
  const noteUrls = (notes.match(/https?:\/\/|www\./gi) ?? []).length;
  const reason =
    CYRILLIC.test(notes) ? "notes: cyrillic"
    : HTML_TAG.test(notes) ? "notes: html"
    : BBCODE.test(notes) ? "notes: bbcode"
    : noteUrls > 1 ? "notes: multiple urls"
    : null;
  if (reason) return { status: "drop", reason };

  const dialCode = normalizeDialCode(str(b.dialCode, 6));
  if (!name) return { status: "invalid", error: "Enter your name." };
  // stripDialCode, not toNationalNumber: no clamping, so an over-long
  // number is rejected rather than trimmed into a valid one.
  const phone = stripDialCode(str(b.phone, 24), dialCode);
  const phoneError = phoneProblem(phone, dialCode);
  if (phoneError) return { status: "invalid", error: phoneError };

  // Preferred date is optional (this is a callback request, not a booked slot),
  // but a date in the past can never be honoured — the form's `min` is only an
  // attribute, so anyone with devtools or curl can still post one. Reject it
  // here and the CRM stays clean.
  //
  // A date we can't parse is blanked rather than rejected: our own form only
  // ever sends ISO, so it means a malformed third-party post, and the phone
  // number is worth far more than the field. Losing the lead over it would be
  // the wrong trade.
  const rawDate = str(b.date, 40);
  const date = isIsoDate(rawDate) ? rawDate : "";
  if (date && date < clinicToday(now)) {
    return { status: "invalid", error: "Please choose a preferred date from today onwards." };
  }

  return {
    status: "ok",
    record: {
      source: str(b.source, 40) || "book_flow",
      name,
      dialCode,
      phone,
      email: str(b.email, 120),
      condition: str(b.condition, 40),
      location: canonicalBranch(str(b.location, 40)),
      doctor: str(b.doctor, 80),
      date,
      time: str(b.time, 20),
      duration: str(b.duration, 40),
      scans: str(b.scans, 5),
      notes,
      attribution: pickAttribution(b.attribution),
    },
  };
}
