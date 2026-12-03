// Reading leads back out of the lead database (lib/leadStore.ts) for the admin
// pages: the filters, the columns, and the CSV and Excel exports.
//
// The table on /admin/leads/ and both exports read the one COLUMNS list, so a
// column added here shows up in all three.

import { adFields, clinicToday } from "@/lib/booking";
import { openLeads } from "@/lib/leadStore";
import { xlsx, type XlsxCell } from "@/lib/xlsx";

export type LeadRow = {
  id: string;
  received_at: string;
  name: string;
  dial_code: string;
  phone: string;
  email: string;
  condition: string;
  location: string;
  doctor: string;
  preferred_date: string;
  preferred_time: string;
  pain_duration: string;
  scans: string;
  notes: string;
  form: string;
  lead_source: string;
  campaign: string;
  landing_page: string;
  page: string;
  payload: string;
  crm_ok: number | null;
  crm_status: number | null;
  crm_error: string | null;
};

// ---------------------------------------------------------------- filters

/** The dropdown filters: the query-string key, its label, and its column. */
export const CHOICES = [
  { key: "source", label: "Ad source", column: "lead_source" },
  { key: "condition", label: "Condition", column: "condition" },
  { key: "clinic", label: "Clinic", column: "location" },
  { key: "formpage", label: "Form page", column: "page" },
  { key: "landing", label: "First page", column: "landing_page" },
  { key: "campaign", label: "Campaign", column: "campaign" },
  { key: "form", label: "Form", column: "form" },
] as const;
type ChoiceKey = (typeof CHOICES)[number]["key"];

export const CRM_STATES = { sent: "Sent", failed: "Failed", none: "Not recorded" } as const;
type CrmState = keyof typeof CRM_STATES;

/** The sortable columns. Only these expressions ever reach ORDER BY. */
const SORTS = {
  received: "received_at",
  name: "LOWER(name)",
  condition: "condition",
  clinic: "location",
  date: "preferred_date",
  source: "lead_source",
  campaign: "campaign",
  landing: "landing_page",
  formpage: "page",
  form: "form",
  crm: "crm_ok",
} as const;
export type SortKey = keyof typeof SORTS;

export type Filters = Record<ChoiceKey, string> & {
  q: string;
  from: string;
  to: string;
  crm: CrmState | "";
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
};

export const PAGE_SIZE = 100;

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** Filters from a query string. Anything unknown or malformed is dropped, not trusted. */
export function parseFilters(sp: URLSearchParams): Filters {
  const get = (k: string) => (sp.get(k) ?? "").trim().slice(0, 200);
  const choices = Object.fromEntries(CHOICES.map((c) => [c.key, get(c.key)])) as Record<ChoiceKey, string>;
  const crm = get("crm");
  const sort = get("sort");
  return {
    ...choices,
    q: get("q"),
    from: isDay(get("from")) ? get("from") : "",
    to: isDay(get("to")) ? get("to") : "",
    crm: crm in CRM_STATES ? (crm as CrmState) : "",
    sort: sort in SORTS ? (sort as SortKey) : "received",
    dir: get("dir") === "asc" ? "asc" : "desc",
    page: Math.max(1, Math.floor(Number(get("p"))) || 1),
  };
}

/** The query string for `f`, with `change` applied. Defaults are left out. */
export function queryString(f: Filters, change: Partial<Filters> = {}): string {
  const all = { ...f, ...change };
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(all)) {
    if (k === "page") continue;
    if (v && !(k === "sort" && v === "received") && !(k === "dir" && v === "desc")) q.set(k, String(v));
  }
  if (all.page > 1) q.set("p", String(all.page));
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** Add `days` to a YYYY-MM-DD day. */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The UTC instant a clinic day starts. The clinics are in IST, which has no daylight saving. */
const istStart = (day: string) => new Date(`${day}T00:00:00+05:30`).toISOString();

/** A LIKE pattern that matches `s` as plain text, with `\` as the escape. */
const contains = (s: string) => `%${s.replace(/[\\%_]/g, "\\$&")}%`;

function where(f: Filters): { sql: string; args: unknown[] } {
  const parts: string[] = [];
  const args: unknown[] = [];
  if (f.q) {
    const like = contains(f.q);
    // LOWER on both sides: SQLite's LIKE ignores case, Postgres's does not.
    const fields = ["name", "email", "notes", "id"].map((c) => `LOWER(${c}) LIKE LOWER(?) ESCAPE '\\'`);
    args.push(like, like, like, like);
    // A phone is stored as bare digits, so "98450 12345" must match too.
    const digits = f.q.replace(/\D/g, "");
    if (digits.length >= 3) {
      fields.push("dial_code || phone LIKE ?");
      args.push(`%${digits}%`);
    }
    parts.push(`(${fields.join(" OR ")})`);
  }
  if (f.from) {
    parts.push("received_at >= ?");
    args.push(istStart(f.from));
  }
  if (f.to) {
    parts.push("received_at < ?");
    args.push(istStart(addDays(f.to, 1)));
  }
  for (const c of CHOICES) {
    if (!f[c.key]) continue;
    parts.push(`${c.column} = ?`);
    args.push(f[c.key]);
  }
  if (f.crm) parts.push({ sent: "crm_ok = 1", failed: "crm_ok = 0", none: "crm_ok IS NULL" }[f.crm]);
  return { sql: parts.length ? `WHERE ${parts.join(" AND ")}` : "", args };
}

/** The leads that match `f`, sorted, one page of them or all with `all`. */
export async function findLeads(f: Filters, all = false): Promise<{ rows: LeadRow[]; total: number }> {
  const db = await openLeads();
  const w = where(f);
  const total = (await db.get<{ n: number }>(`SELECT CAST(COUNT(*) AS INTEGER) AS n FROM leads ${w.sql}`, w.args))?.n ?? 0;
  const order = `ORDER BY ${SORTS[f.sort]} ${f.dir === "asc" ? "ASC" : "DESC"}, received_at DESC`;
  const page = all ? "" : `LIMIT ${PAGE_SIZE} OFFSET ${(f.page - 1) * PAGE_SIZE}`;
  const rows = await db.all<LeadRow>(`SELECT * FROM leads ${w.sql} ${order} ${page}`, w.args);
  return { rows, total };
}

/** Each dropdown's values, most leads first, with their counts. */
export async function choiceValues(): Promise<Record<ChoiceKey, { value: string; count: number }[]>> {
  const db = await openLeads();
  const lists = await Promise.all(
    CHOICES.map((c) =>
      db.all<{ value: string; count: number }>(
        `SELECT ${c.column} AS value, CAST(COUNT(*) AS INTEGER) AS count FROM leads WHERE ${c.column} != '' GROUP BY 1 ORDER BY 2 DESC, 1`,
      ),
    ),
  );
  return Object.fromEntries(CHOICES.map((c, i) => [c.key, lists[i]])) as Record<ChoiceKey, { value: string; count: number }[]>;
}

/** The numbers above the table. "Today" is the clinic's day, in IST. */
export async function leadCounts(now = new Date()) {
  const today = clinicToday(now);
  const db = await openLeads();
  const n = (cond: string) => `CAST(COALESCE(SUM(CASE WHEN ${cond} THEN 1 ELSE 0 END), 0) AS INTEGER)`;
  const row = await db.get<{ total: number; today: number; week: number; failed: number }>(
    `SELECT CAST(COUNT(*) AS INTEGER) AS total,
      ${n("received_at >= ?")} AS today,
      ${n("received_at >= ?")} AS week,
      ${n("crm_ok = 0")} AS failed
    FROM leads`,
    [istStart(today), istStart(addDays(today, -6))],
  );
  return row ?? { total: 0, today: 0, week: 0, failed: 0 };
}

// ---------------------------------------------------------------- formats

const IST = "Asia/Kolkata";
const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 86_400_000;
const EXCEL_EPOCH_DAYS = 25569; // 1970-01-01 as an Excel serial

const shortDateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: IST, day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
const shortDate = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" });

/** "29 Oct 2026, 14:05" in IST. */
export const showDateTime = (iso: string) => shortDateTime.format(new Date(iso));
/** "30 Oct 2026" for a YYYY-MM-DD, or the text as it is when it is not one. */
export const showDate = (day: string) => (isDay(day) ? shortDate.format(new Date(`${day}T00:00:00Z`)) : day);

/** "+91 98450 12345". Other countries keep the number as typed. */
export function showPhone(r: Pick<LeadRow, "dial_code" | "phone">): string {
  const n = r.dial_code === "+91" && r.phone.length === 10 ? `${r.phone.slice(0, 5)} ${r.phone.slice(5)}` : r.phone;
  return `${r.dial_code} ${n}`;
}

export function showCrm(r: Pick<LeadRow, "crm_ok" | "crm_status" | "crm_error">): { label: string; detail: string } {
  if (r.crm_ok === null) return { label: CRM_STATES.none, detail: "Saved before the CRM result was stored" };
  const detail = r.crm_error || (r.crm_status ? `HTTP ${r.crm_status}` : "");
  return { label: r.crm_ok ? CRM_STATES.sent : CRM_STATES.failed, detail };
}

/** The ad fields as Zoho gets them, worked out again so leads from before they were sent have them too. */
const ad = (r: LeadRow, key: keyof ReturnType<typeof adFields>): string => {
  try {
    const p = JSON.parse(r.payload) as { attribution?: Record<string, string> };
    return adFields(p.attribution ?? {}, r.lead_source)[key];
  } catch {
    return "";
  }
};

const attr = (r: LeadRow, key: string): string => {
  try {
    const v = (JSON.parse(r.payload) as Record<string, unknown>)[key];
    return typeof v === "string" ? v : "";
  } catch {
    return "";
  }
};

// ---------------------------------------------------------------- columns

type Column = {
  label: string;
  /** Width in the Excel file, in characters. */
  width: number;
  /** Shown in the table on the page. The rest are in the exports only. */
  table?: boolean;
  sort?: SortKey;
  /** The text, for the page and the CSV file. */
  text: (r: LeadRow) => string;
  /** A typed value for the Excel file, when plain text is not the best type. */
  cell?: (r: LeadRow) => XlsxCell;
  /** The CSV text, when a machine-friendly form beats the one on the page. */
  csv?: (r: LeadRow) => string;
};

const excelDateTime = (iso: string): XlsxCell => ({ serial: (Date.parse(iso) + IST_OFFSET_MS) / DAY_MS + EXCEL_EPOCH_DAYS, time: true });
const excelDate = (day: string): XlsxCell => (isDay(day) ? { serial: Date.parse(`${day}T00:00:00Z`) / DAY_MS + EXCEL_EPOCH_DAYS, time: false } : day);

const csvDateTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export const COLUMNS: Column[] = [
  { label: "Received (IST)", width: 18, table: true, sort: "received", text: (r) => showDateTime(r.received_at), cell: (r) => excelDateTime(r.received_at),
    csv: (r) => csvDateTime.format(new Date(r.received_at)).replace(",", "") },
  { label: "Name", width: 24, table: true, sort: "name", text: (r) => r.name },
  { label: "Phone", width: 17, table: true, text: showPhone, csv: (r) => `${r.dial_code}${r.phone}` },
  { label: "Condition", width: 16, table: true, sort: "condition", text: (r) => r.condition },
  { label: "Clinic", width: 16, table: true, sort: "clinic", text: (r) => r.location },
  { label: "Ad source", width: 11, table: true, sort: "source", text: (r) => r.lead_source },
  { label: "Campaign", width: 22, table: true, sort: "campaign", text: (r) => r.campaign },
  { label: "Ad group / Ad set", width: 22, table: true, text: (r) => ad(r, "ad_group_name") },
  { label: "Ad name", width: 22, table: true, text: (r) => ad(r, "ad_name") },
  { label: "Keyword", width: 22, table: true, text: (r) => ad(r, "keyword") },
  { label: "Form page", width: 30, table: true, sort: "formpage", text: (r) => r.page },
  { label: "First page", width: 30, table: true, sort: "landing", text: (r) => r.landing_page },
  { label: "CRM", width: 12, table: true, sort: "crm", text: (r) => showCrm(r).label },
  { label: "Preferred date", width: 14, table: true, sort: "date", text: (r) => showDate(r.preferred_date), cell: (r) => excelDate(r.preferred_date) },
  { label: "Email", width: 26, table: true, text: (r) => r.email },
  { label: "Notes", width: 40, table: true, text: (r) => r.notes },
  { label: "Form", width: 18, table: true, sort: "form", text: (r) => r.form },
  { label: "Lead ID", width: 20, table: true, text: (r) => r.id },
  // No form asks for these since the 5-step booking form left on 14 Jul 2026,
  // so they are in the exports only, for older leads.
  { label: "Preferred time", width: 14, text: (r) => r.preferred_time },
  { label: "Doctor", width: 20, text: (r) => r.doctor },
  { label: "Pain for", width: 14, text: (r) => r.pain_duration },
  { label: "Scans", width: 8, text: (r) => r.scans },
  { label: "CRM detail", width: 18, text: (r) => showCrm(r).detail },
  ...(
    [
      ["utm_source", "UTM source"], ["utm_medium", "UTM medium"], ["utm_term", "UTM term"], ["utm_content", "UTM content"],
      ["device_type", "Device"], ["gclid", "Google click ID"],
      ["fbclid", "Facebook click ID"], ["referrer", "Referrer"],
    ] as const
  ).map(([key, label]): Column => ({ label, width: 18, text: (r) => attr(r, key) })),
];

// ---------------------------------------------------------------- exports

/**
 * A cell that Excel or Sheets would run as a formula starts with one of these.
 * A lead's name is typed by anyone on the internet, so such a cell gets a
 * leading apostrophe (OWASP, "CSV Injection"). A plain signed number is left
 * alone: a formula needs more than digits.
 */
const FORMULA_START = /^[=+\-@\t\r]/;
const csvCell = (s: string) => {
  const safe = FORMULA_START.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** The CSV file: UTF-8 with a byte-order mark, which Excel needs to read the text as UTF-8. */
export function leadsCsv(rows: LeadRow[]): string {
  const lines = [COLUMNS.map((c) => csvCell(c.label)), ...rows.map((r) => COLUMNS.map((c) => csvCell((c.csv ?? c.text)(r))))];
  return "﻿" + lines.map((l) => l.join(",")).join("\r\n") + "\r\n";
}

/** The Excel file. */
export function leadsXlsx(rows: LeadRow[]): Buffer {
  return xlsx("Leads", COLUMNS, rows.map((r) => COLUMNS.map((c) => (c.cell ? c.cell(r) : c.text(r)))));
}
