// HTML for the admin pages (app/admin).
//
// The admin pages are route handlers that return a whole document, not React
// pages. A page under app/ always renders inside app/layout.tsx, and that
// layout loads Google Tag Manager, GA and Microsoft Clarity. Clarity records
// sessions, so a React admin page would send every lead's name and phone to
// those tools. A route handler skips the layout.
//
// Without React's escaping, `html` does it: every value placed in the template
// is escaped, unless it is itself the output of `html`. A lead's name can never
// become markup by mistake, because a raw string has no way in.

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Markup that is already safe: the output of `html`. */
export class Html {
  constructor(readonly text: string) {}
}

function render(v: unknown): string {
  if (v instanceof Html) return v.text;
  if (Array.isArray(v)) return v.map(render).join("");
  if (v === null || v === undefined || v === false) return "";
  return String(v).replace(/[&<>"']/g, (c) => ESC[c]);
}

/** A template of markup. Each value in it is escaped; arrays and nested `html` are joined. */
export function html(strings: TemplateStringsArray, ...values: unknown[]): Html {
  return new Html(strings.reduce((out, s, i) => out + render(values[i - 1]) + s));
}

const CSS = `
*{box-sizing:border-box}
body{margin:0;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1f2a2e;background:#f3f5f6}
a{color:#0b6e69}
.bar{display:flex;align-items:center;gap:12px;padding:12px 20px;background:#0f3b3a;color:#fff;flex-wrap:wrap}
.bar h1{font-size:18px;margin:0}
.bar .muted{color:#a9c9c6}
.bar .spacer{flex:1}
.bar form{margin:0}
.btn{display:inline-block;padding:7px 14px;border-radius:6px;border:1px solid #cfd8da;background:#fff;color:#0f3b3a;font:inherit;font-weight:600;text-decoration:none;cursor:pointer}
.btn.primary{background:#14857e;border-color:#14857e;color:#fff}
.bar .btn.ghost{background:transparent;color:#fff;border-color:#5f8f8b}
main{padding:16px 20px 32px}
.stats{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.stat{background:#fff;border:1px solid #dfe5e7;border-radius:8px;padding:10px 16px;min-width:140px;color:inherit;text-decoration:none}
.stat b{display:block;font-size:22px}
.stat span{color:#5d6b70;font-size:12px;text-transform:uppercase;letter-spacing:.04em}
.stat.bad b{color:#b42318}
.filters{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;background:#fff;border:1px solid #dfe5e7;border-radius:8px;padding:12px}
.filters label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#5d6b70}
.filters input,.filters select{font:inherit;padding:6px 8px;border:1px solid #cfd8da;border-radius:6px;background:#fff;color:#1f2a2e;max-width:220px}
.filters input[type=search]{width:260px;max-width:none}
.ranges{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.ranges a{padding:4px 10px;border-radius:999px;border:1px solid #cfd8da;background:#fff;text-decoration:none;color:#1f2a2e;font-size:13px}
.ranges a.on{background:#0f3b3a;border-color:#0f3b3a;color:#fff}
.count{margin:8px 0;color:#5d6b70}
.sheet{overflow:auto;max-height:calc(100vh - 150px);background:#fff;border:1px solid #c9d2d5}
table{border-collapse:separate;border-spacing:0;font-size:13px}
th,td{border-right:1px solid #e1e6e8;border-bottom:1px solid #e1e6e8;padding:5px 8px;white-space:nowrap;text-align:left;vertical-align:top}
thead th{position:sticky;top:0;z-index:2;background:#eef1f2;font-weight:600;border-bottom:1px solid #c9d2d5}
thead th a{color:inherit;text-decoration:none}
th.n,td.n{position:sticky;left:0;z-index:1;background:#eef1f2;color:#7a878c;text-align:right;min-width:44px}
thead th.n{z-index:3}
tbody tr:hover td{background:#f4faf9}
tbody tr:hover td.n{background:#e3ecec}
td.notes{max-width:320px;overflow:hidden;text-overflow:ellipsis}
td.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px}
.pill{display:inline-block;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:600}
.pill.sent{background:#e3f4ea;color:#17663a}
.pill.failed{background:#fde8e6;color:#b42318}
.pill.none{background:#eef1f2;color:#5d6b70}
.pager{display:flex;gap:12px;align-items:center;margin-top:12px}
.empty{padding:40px;text-align:center;color:#5d6b70;background:#fff;border:1px solid #dfe5e7;border-radius:8px}
.login{max-width:360px;margin:12vh auto;background:#fff;border:1px solid #dfe5e7;border-radius:10px;padding:28px}
.login h1{margin:0 0 4px;font-size:20px}
.login p{color:#5d6b70;margin:0 0 18px}
.login input{width:100%;font:inherit;padding:9px 10px;border:1px solid #cfd8da;border-radius:6px;margin:6px 0 14px}
.login .btn{width:100%}
.error{background:#fde8e6;color:#b42318;padding:8px 10px;border-radius:6px;margin-bottom:14px}
`;

/**
 * A whole admin document. no-store keeps it out of Cloudflare and the browser
 * cache, and noindex keeps it out of search.
 */
export function adminPage(title: string, body: Html, status = 200, extra: Record<string, string> = {}): Response {
  const doc = html`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><link rel="icon" href="/icon.png" type="image/png"><title>${title} | Alleviate admin</title>
<style>${new Html(CSS)}</style></head><body>${body}</body></html>`;
  return new Response(doc.text, { status, headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE, ...extra } });
}

export const NO_STORE = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };

/** A 303 to a path on this site. Relative, so it holds whatever host name the proxy passed on. */
export const seeOther = (location: string, extra: Record<string, string> = {}) =>
  new Response(null, { status: 303, headers: { location, ...NO_STORE, ...extra } });
