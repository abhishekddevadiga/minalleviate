// Durable copies of every callback request, both on the server's own disk: a
// line in a file, then a row in a SQLite database. The admin page
// (app/admin/leads) reads the database.
//
// Why on the server and not a hosted database: the Supabase project this
// replaced stopped resolving in DNS in October 2026, and every lead after that
// failed to reach it without anyone noticing. A file on the app's own disk has
// no network to fail. The cost is that both copies sit on one disk: the
// off-server backup of /var/lib/alleviate is set up outside this repo.
//
// Both paths sit outside /root on purpose: scripts/deploy.sh syncs /root with
// `rsync --delete`, and a file in a synced folder would vanish on the next
// deploy. The service runs as root, so it may create the folder. LEAD_FILE and
// LEAD_DB move them for the test server.

import Database from "better-sqlite3";
import { chmodSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { appendFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { adFields, type SanitizedBooking } from "@/lib/booking";

const LEAD_FILE = process.env.LEAD_FILE || "/var/lib/alleviate/leads.jsonl";
const LEAD_DB = process.env.LEAD_DB || "/var/lib/alleviate/leads.db";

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

// Empty strings, not NULL, for a blank field: the dashboard filters compare
// with `=`, and NULL never equals anything. crm_ok is the one exception.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS leads (
  id             TEXT PRIMARY KEY,   -- APC-..., the same id as the Pabbly task
  received_at    TEXT NOT NULL,      -- ISO 8601 in UTC, so text order is time order
  name           TEXT NOT NULL,
  dial_code      TEXT NOT NULL,      -- '+91'
  phone          TEXT NOT NULL,      -- the national number, digits only
  email          TEXT NOT NULL,
  condition      TEXT NOT NULL,
  location       TEXT NOT NULL,      -- the clinic picked in the form
  doctor         TEXT NOT NULL,
  preferred_date TEXT NOT NULL,      -- YYYY-MM-DD
  preferred_time TEXT NOT NULL,
  pain_duration  TEXT NOT NULL,
  scans          TEXT NOT NULL,
  notes          TEXT NOT NULL,
  form           TEXT NOT NULL,      -- which form: lp_hero_form, book_modal, ...
  lead_source    TEXT NOT NULL,      -- Google / Facebook / Instagram / Website
  campaign       TEXT NOT NULL,      -- utm_campaign, else the Google Ads campaign name or id
  landing_page   TEXT NOT NULL,      -- the first page this browser saw on the site, path only
  page           TEXT NOT NULL,      -- the page the form was sent from, path only
  payload        TEXT NOT NULL,      -- the exact JSON Pabbly got
  crm_ok         INTEGER,            -- 1 sent, 0 failed, NULL not recorded
  crm_status     INTEGER,            -- the HTTP status Pabbly returned
  crm_error      TEXT                -- timeout or network error, when there was no status
);
CREATE INDEX IF NOT EXISTS leads_received_at ON leads (received_at);
`;

// A lead already there is left as it is, except for a blank page: the first
// booking after a restart opens the database, and that import copies in the
// booking's own file line, which has no page, a moment before this insert.
const INSERT = `INSERT INTO leads (id, received_at, name, dial_code, phone, email, condition,
  location, doctor, preferred_date, preferred_time, pain_duration, scans, notes, form, lead_source,
  campaign, landing_page, page, payload)
VALUES (@id, @received_at, @name, @dial_code, @phone, @email, @condition, @location, @doctor,
  @preferred_date, @preferred_time, @pain_duration, @scans, @notes, @form, @lead_source, @campaign,
  @landing_page, @page, @payload)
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

let db: Database.Database | undefined;

/**
 * The lead database, opened on first use. Never at import time: `next build`
 * loads this module, and the build machine has no /var/lib/alleviate.
 */
export function leadDb(): Database.Database {
  if (db) return db;
  mkdirSync(dirname(LEAD_DB), { recursive: true, mode: 0o700 });
  const conn = new Database(LEAD_DB);
  // Before WAL mode: SQLite gives the -wal and -shm files the database's mode.
  chmodSync(LEAD_DB, 0o600);
  // WAL lets the dashboard read while a booking writes, with no lock between them.
  conn.pragma("journal_mode = WAL");
  conn.pragma("busy_timeout = 5000");
  conn.exec(SCHEMA);
  importLeadFile(conn);
  db = conn;
  return conn;
}

/**
 * Copy every line of LEAD_FILE that the database lacks, once per process
 * start. It fills a new database with the leads saved before it existed, and
 * it heals a lead whose row failed to write while its line did not.
 */
function importLeadFile(conn: Database.Database) {
  if (!existsSync(LEAD_FILE)) return;
  // ponytail: reads the whole file at each start, about 1 KB a lead; fine for years of leads.
  const insert = conn.prepare(INSERT);
  let added = 0;
  conn.transaction(() => {
    for (const line of readFileSync(LEAD_FILE, "utf8").split("\n")) {
      if (!line.trim()) continue;
      try {
        added += insert.run(toRow(JSON.parse(line))).changes;
      } catch {
        // A line cut short by a crash mid-write. The rest still count.
      }
    }
  })();
  if (added) console.info(`[lead] imported ${added} from ${LEAD_FILE}`);
}

/**
 * Store one lead, before the CRM hand-off: the row exists even when Pabbly is
 * down. Its crm_* columns stay null until recordDelivery fills them.
 *
 * Never throws, for the same reason as writeLeadFile. A retried submission
 * carries the same id and is ignored.
 */
export function recordLead(record: LeadRecord, page = ""): boolean {
  try {
    leadDb().prepare(INSERT).run(toRow(record, page));
    return true;
  } catch (e) {
    console.error(`[lead] ${record.id} db insert ${reason(e)}`);
    return false;
  }
}

/** Store what the Pabbly hand-off did on the lead's row. */
export function recordDelivery(id: string, delivery: Delivery): boolean {
  try {
    leadDb()
      .prepare("UPDATE leads SET crm_ok = ?, crm_status = ?, crm_error = ? WHERE id = ?")
      .run(delivery.ok ? 1 : 0, delivery.status ?? null, delivery.error ?? null, id);
    return true;
  } catch (e) {
    console.error(`[lead] ${id} db update ${reason(e)}`);
    return false;
  }
}
