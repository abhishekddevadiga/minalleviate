// Durable copies of every callback request. The admin page (app/admin/leads)
// reads the database.
//
// On Vercel (DATABASE_URL set): one row in a hosted Postgres database. A
// serverless function has no disk that outlives the request.
//
// Locally and in tests (no DATABASE_URL): a line in LEAD_FILE, then a row in a
// SQLite file at LEAD_DB. See lib/leadDb.ts.
//
// The earlier Supabase store stopped resolving in DNS in October 2026 and
// leads after that failed silently. Whatever database DATABASE_URL points at,
// every write failure is logged, and the CRM hand-off still runs.

import { existsSync, readFileSync } from "node:fs";
import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { adFields, type SanitizedBooking } from "@/lib/booking";
import { leadDb, usesPostgres, type LeadDb } from "@/lib/leadDb";

const LEAD_FILE = process.env.LEAD_FILE || "/var/lib/alleviate/leads.jsonl";

export type Delivery = {
  ok: boolean;
  /** HTTP status Pabbly returned, when it returned one. */
  status?: number;
  /** Timeout or network failure, when there was no status to record. */
  error?: string;
};

/**
 * The payload app/api/book/route.ts builds and sends to Pabbly: the sanitized
 * booking, plus its id, time and lead source. The attribution keys also sit
 * flat on the top level, so the type only names what this file reads.
 */
export type LeadRecord = SanitizedBooking & {
  id: string;
  received_at: string;
  lead_source: string;
  /** The first page this browser saw on the site. Older lines lack it: attribution.landing_page held it then. */
  first_page?: string;
};

const reason = (e: unknown) => (e instanceof Error ? ("code" in e ? String(e.code) : e.name) : "unknown");

/**
 * Append one lead to LEAD_FILE as a JSON line, before anything leaves the box.
 * The line is the exact payload Pabbly gets, so a lost lead can be sent again
 * as it is. Patient data, so the file and its folder are root-only.
 *
 * Never throws: a full disk must not cost the clinic the lead's CRM hand-off.
 */
export async function writeLeadFile(record: { id: string }): Promise<boolean> {
  // On Vercel there is no lasting disk: the hosted database is the durable copy.
  if (usesPostgres()) return false;
  // ponytail: one file that only grows, about 1 KB a lead; rotate it if it ever matters.
  try {
    await mkdir(dirname(LEAD_FILE), { recursive: true, mode: 0o700 });
    await appendFile(LEAD_FILE, JSON.stringify(record) + "\n", { mode: 0o600 });
    return true;
  } catch (e) {
    console.error(`[lead] ${record.id} file ${reason(e)}`);
    return false;
  }
}

// A lead already there is left as it is, except for a blank page: the first
// booking after a restart opens the database, and that import copies in the
// booking's own file line, which has no page, a moment before this insert.
const INSERT = `INSERT INTO leads (id, received_at, name, dial_code, phone, email, condition,
  location, doctor, preferred_date, preferred_time, pain_duration, scans, notes, form, lead_source,
  campaign, landing_page, page, payload)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT (id) DO UPDATE SET page = excluded.page WHERE leads.page = '' AND excluded.page != ''`;

/**
 * One row from one payload. Every field defaults, as lines in the file may
 * predate a field. `page` is not in the payload: the route reads it from the
 * request, and a lead imported from the file has none.
 */
function toRow(r: LeadRecord, page = "") {
  const a: Record<string, string> = r.attribution ?? {};
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    id: r.id,
    received_at: r.received_at,
    name: s(r.name),
    dial_code: s(r.dialCode) || "+91",
    phone: s(r.phone),
    email: s(r.email),
    condition: s(r.condition),
    location: s(r.location),
    doctor: s(r.doctor),
    preferred_date: s(r.date),
    preferred_time: s(r.time),
    pain_duration: s(r.duration),
    scans: s(r.scans),
    notes: s(r.notes),
    form: s(r.source),
    lead_source: s(r.lead_source),
    campaign: adFields(a, s(r.lead_source)).ad_campaign_name,
    landing_page: (s(r.first_page) || s(a.landing_page)).split("?")[0],
    page,
    payload: JSON.stringify(r),
  };
}

/** toRow's values in INSERT's column order. */
const insertArgs = (r: ReturnType<typeof toRow>) => [
  r.id, r.received_at, r.name, r.dial_code, r.phone, r.email, r.condition, r.location, r.doctor,
  r.preferred_date, r.preferred_time, r.pain_duration, r.scans, r.notes, r.form, r.lead_source,
  r.campaign, r.landing_page, r.page, r.payload,
];

let fileImported = false;

/**
 * The lead database. On local disk (no DATABASE_URL), the first open also
 * copies in every line of LEAD_FILE the database lacks: it fills a new
 * database with leads saved before it existed, and heals a row that failed to
 * write while its line did not.
 */
export async function openLeads(): Promise<LeadDb> {
  const db = await leadDb();
  if (!fileImported && !usesPostgres()) {
    fileImported = true;
    await importLeadFile(db);
  }
  return db;
}

async function importLeadFile(db: LeadDb) {
  if (!existsSync(LEAD_FILE)) return;
  let added = 0;
  for (const line of readFileSync(LEAD_FILE, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      added += await db.run(INSERT, insertArgs(toRow(JSON.parse(line))));
    } catch {
      // A line cut short by a crash mid-write. The rest still count.
    }
  }
  if (added) console.info(`[lead] imported ${added} from ${LEAD_FILE}`);
}

/**
 * Store one lead, before the CRM hand-off: the row exists even when Pabbly is
 * down. Its crm_* columns stay null until recordDelivery fills them.
 *
 * Never throws, for the same reason as writeLeadFile. A retried submission
 * carries the same id and is ignored.
 */
export async function recordLead(record: LeadRecord, page = ""): Promise<boolean> {
  try {
    await (await openLeads()).run(INSERT, insertArgs(toRow(record, page)));
    return true;
  } catch (e) {
    console.error(`[lead] ${record.id} db insert ${reason(e)}`);
    return false;
  }
}

/** Store what the Pabbly hand-off did on the lead's row. */
export async function recordDelivery(id: string, delivery: Delivery): Promise<boolean> {
  try {
    await (await openLeads()).run(
      "UPDATE leads SET crm_ok = ?, crm_status = ?, crm_error = ? WHERE id = ?",
      [delivery.ok ? 1 : 0, delivery.status ?? null, delivery.error ?? null, id],
    );
    return true;
  } catch (e) {
    console.error(`[lead] ${id} db update ${reason(e)}`);
    return false;
  }
}
