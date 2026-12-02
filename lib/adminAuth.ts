// One shared password for the admin pages (app/admin), and the session cookie
// a correct password buys.
//
// The server holds only the password's SHA-256, in ADMIN_PASSWORD_SHA256, so
// the env file never contains the password itself. Hex is also safe in a
// dotenv file, where a password with `$` or `#` in it is not. The deploy
// workflow writes the hash from the ADMIN_PASSWORD secret.
//
// The session is `<expiry>.<HMAC of the expiry>`, keyed with the hash. Nothing
// is stored on the server, and a new password ends every session at once.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "apc_admin";
const SESSION_SECONDS = 12 * 60 * 60;

const sha256 = (s: string) => createHash("sha256").update(s, "utf8").digest();

/** The password hash, or null when the dashboard is not set up on this server. */
function passwordHash(): Buffer | null {
  const hex = process.env.ADMIN_PASSWORD_SHA256?.trim().toLowerCase();
  return hex && /^[0-9a-f]{64}$/.test(hex) ? Buffer.from(hex, "hex") : null;
}

export const adminConfigured = () => passwordHash() !== null;

/** True when `password` is the admin password. Constant time. */
export function checkPassword(password: string): boolean {
  const hash = passwordHash();
  // ponytail: one unsalted SHA-256, fine for a long shared password; scrypt if it ever has to resist a stolen env file.
  return hash !== null && timingSafeEqual(sha256(password), hash);
}

const sign = (key: Buffer, exp: number) => createHmac("sha256", key).update(`admin:${exp}`).digest("base64url");

/** The Set-Cookie value that starts a session. */
export function sessionCookie(): string {
  const hash = passwordHash();
  if (!hash) throw new Error("ADMIN_PASSWORD_SHA256 is not set");
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${SESSION_COOKIE}=${exp}.${sign(hash, exp)}; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
}

/** The Set-Cookie value that ends a session. */
export const endSessionCookie = () => `${SESSION_COOKIE}=; Path=/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

/** True when the request carries a session cookie that is signed and not expired. */
export function isSignedIn(req: Request): boolean {
  const hash = passwordHash();
  if (!hash) return false;
  const value = req.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  const [expText, mac] = value?.split(".") ?? [];
  const exp = Number(expText);
  if (!mac || !Number.isInteger(exp) || exp < Date.now() / 1000) return false;
  const want = Buffer.from(sign(hash, exp));
  const got = Buffer.from(mac);
  return got.length === want.length && timingSafeEqual(got, want);
}
