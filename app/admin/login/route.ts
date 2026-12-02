import { adminConfigured, checkPassword, isSignedIn, sessionCookie } from "@/lib/adminAuth";
import { adminPage, html, seeOther } from "@/lib/adminHtml";
import { clientIp, limiter } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Every attempt counts. 10 per address, and 50 across all addresses, in any
// 15 minutes: the second cap holds when the attempts come from many addresses.
const WINDOW_MS = 15 * 60_000;
const perAddress = limiter(10, WINDOW_MS);
const overall = limiter(50, WINDOW_MS);

function loginPage(error = "", status = 200): Response {
  const off = !adminConfigured();
  return adminPage(
    "Sign in",
    html`<form class="login" method="post" action="/admin/login/">
  <h1>Leads dashboard</h1>
  <p>Alleviate Pain Clinic</p>
  ${error && html`<div class="error" role="alert">${error}</div>`}
  ${off
    ? html`<div class="error" role="alert">The dashboard is off on this server: ADMIN_PASSWORD_SHA256 is not set.</div>`
    : html`<label for="password">Password</label>
  <input id="password" name="password" type="password" autocomplete="current-password" required autofocus>
  <button class="btn primary" type="submit">Sign in</button>`}
</form>`,
    off ? 503 : status,
  );
}

export function GET(req: Request) {
  return isSignedIn(req) ? seeOther("/admin/leads/") : loginPage();
}

export async function POST(req: Request) {
  if (!adminConfigured()) return loginPage();
  if (perAddress(clientIp(req)) || overall("all")) return loginPage("Too many attempts. Wait 15 minutes, then try again.", 429);
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  if (!checkPassword(password)) {
    console.info(`[admin] wrong password from ${clientIp(req)}`);
    return loginPage("Wrong password.", 401);
  }
  return seeOther("/admin/leads/", { "set-cookie": sessionCookie() });
}
