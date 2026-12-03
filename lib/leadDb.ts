// The lead database, behind one small async interface so the same SQL runs on
// either of two backends:
//
//   - Postgres, when DATABASE_URL is set. This is production on Vercel: a
//     serverless function has no disk that outlives the request, so leads
//     must live in a hosted database (Neon, Supabase, Vercel Postgres, ...).
//   - SQLite on local disk otherwise (LEAD_DB), for development and tests.
//
// SQL is written once, with `?` placeholders and only syntax both engines
// accept; the Postgres path renumbers the placeholders to $1, $2, ...
// Counts are written CAST(... AS INTEGER): Postgres returns a bare COUNT or
// SUM as a bigint string, and the callers want numbers.

type Row = Record<string, unknown>;

export type LeadDb = {
  /** Every row the statement returns. */
  all<T = Row>(sql: string, args?: unknown[]): Promise<T[]>;
  /** The first row, or undefined. */
  get<T = Row>(sql: string, args?: unknown[]): Promise<T | undefined>;
  /** A statement for its effect; resolves to the number of rows it changed. */
  run(sql: string, args?: unknown[]): Promise<number>;
};

// Empty strings, not NULL, for a blank field: the dashboard filters compare
// with `=`, and NULL never equals anything. crm_ok is the one exception.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS leads (
    id             TEXT PRIMARY KEY,
    received_at    TEXT NOT NULL,
    name           TEXT NOT NULL,
    dial_code      TEXT NOT NULL,
    phone          TEXT NOT NULL,
    email          TEXT NOT NULL,
    condition      TEXT NOT NULL,
    location       TEXT NOT NULL,
    doctor         TEXT NOT NULL,
    preferred_date TEXT NOT NULL,
    preferred_time TEXT NOT NULL,
    pain_duration  TEXT NOT NULL,
    scans          TEXT NOT NULL,
    notes          TEXT NOT NULL,
    form           TEXT NOT NULL,
    lead_source    TEXT NOT NULL,
    campaign       TEXT NOT NULL,
    landing_page   TEXT NOT NULL,
    page           TEXT NOT NULL,
    payload        TEXT NOT NULL,
    crm_ok         INTEGER,
    crm_status     INTEGER,
    crm_error      TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS leads_received_at ON leads (received_at)`,
];

/** True when leads go to a hosted Postgres database rather than local disk. */
export const usesPostgres = () => !!process.env.DATABASE_URL;

let ready: Promise<LeadDb> | undefined;

/**
 * The lead database, opened on first use. Never at import time: `next build`
 * loads this module, and the build machine has no database to reach.
 */
export function leadDb(): Promise<LeadDb> {
  if (!ready) {
    ready = (usesPostgres() ? openPostgres() : openSqlite()).catch((e) => {
      ready = undefined; // let the next request try again
      throw e;
    });
  }
  return ready;
}

/** `?` placeholders to Postgres's `$1`, `$2`, ... Our SQL never has a `?` inside a string literal. */
const numbered = (sql: string) => {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
};

async function openPostgres(): Promise<LeadDb> {
  const { default: postgres } = await import("postgres");
  // One connection per serverless instance is plenty for a lead form. `prepare:
  // false` keeps it working behind a transaction pooler (Neon, Supabase).
  const sql = postgres(process.env.DATABASE_URL as string, { max: 1, prepare: false, idle_timeout: 20 });
  for (const stmt of SCHEMA) await sql.unsafe(stmt);
  const exec = async (text: string, args: unknown[] = []) =>
    sql.unsafe(numbered(text), args as never[]);
  return {
    async all<T>(text: string, args?: unknown[]) {
      return (await exec(text, args)) as unknown as T[];
    },
    async get<T>(text: string, args?: unknown[]) {
      const rows = await exec(text, args);
      return rows.length ? (rows[0] as T) : undefined;
    },
    async run(text: string, args?: unknown[]) {
      return (await exec(text, args)).count ?? 0;
    },
  };
}

async function openSqlite(): Promise<LeadDb> {
  const { mkdirSync, chmodSync } = await import("node:fs");
  const { dirname } = await import("node:path");
  const { default: Database } = await import("better-sqlite3");
  const file = process.env.LEAD_DB || "/var/lib/alleviate/leads.db";
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const conn = new Database(file);
  chmodSync(file, 0o600);
  // WAL lets the dashboard read while a booking writes, with no lock between them.
  conn.pragma("journal_mode = WAL");
  conn.pragma("busy_timeout = 5000");
  for (const stmt of SCHEMA) conn.exec(stmt);
  return {
    async all<T>(text: string, args: unknown[] = []) {
      return conn.prepare(text).all(...args) as T[];
    },
    async get<T>(text: string, args: unknown[] = []) {
      return conn.prepare(text).get(...args) as T | undefined;
    },
    async run(text: string, args: unknown[] = []) {
      return conn.prepare(text).run(...args).changes;
    },
  };
}
