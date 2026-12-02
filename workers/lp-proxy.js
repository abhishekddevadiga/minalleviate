/**
 * Serves the campaign landing pages on the live domain.
 *
 * alleviatepainclinic.com is WordPress, on a different host entirely. Only the
 * /lp/* pages come from our Next origin, so this Worker sits on a handful of
 * paths and forwards just those to new.alleviatepainclinic.com. Everything else
 * on the domain never reaches this code.
 *
 * Why a Worker and not an Origin Rule: an Origin Rule is the natural tool, but
 * changing the origin host is an Enterprise entitlement and this zone is Free -
 * the API rejects it with "not entitled to use the Origin Host override".
 *
 * Request budget: the Free plan allows 100k Worker requests/day and a cold
 * visit to a landing page costs ~46 (1 document + 44 /_next/ + an image), so
 * roughly 2,000 first-time visits/day. Repeat views are mostly browser cache
 * and cost nothing. If campaigns outgrow that, Workers Paid is $5/mo for 10M
 * and needs no change here.
 */

const ORIGIN = "https://new.alleviatepainclinic.com";
const ORIGIN_HOST = "new.alleviatepainclinic.com";

/**
 * Paths this Worker owns. Deliberately narrow, and checked again here rather
 * than trusting the route patterns alone - a route edited in the dashboard
 * could widen without anyone touching this file, and the failure mode is
 * serving our 404 in place of a live WordPress page.
 *
 * /lp/ itself is NOT ours: that is "Landing 2025", a real WordPress page listed
 * in their sitemap. The route pattern /lp/* matches it, so it has to be
 * excluded here or publishing this Worker takes that page down.
 */
function isOurs(pathname) {
  // The app terminates every URL with a slash (trailingSlash in next.config),
  // so both forms reach this Worker: the canonical "/lp/knee-pain/" and the
  // slashless one that Next 308s to it. Compare without the trailing slash so a
  // config change on our side cannot quietly unroute a path - the booking
  // endpoint moved from /api/book to /api/book/ exactly that way, and an exact
  // match would have sent every landing-page submission to WordPress instead.
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (p === "/lp") return false;
  return (
    p.startsWith("/lp/") ||
    p.startsWith("/_next/") ||
    p.startsWith("/images/") ||
    p === "/api/book" ||
    // Next's generated favicons. WordPress serves its own from
    // /wp-content/uploads and /favicon.ico, and neither is claimed here -
    // taking /favicon.ico would change the icon on every page of the live site.
    p === "/icon.png" ||
    p === "/apple-icon.png"
  );
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Anything not ours goes to the zone's real origin, untouched.
    if (!isOurs(url.pathname)) return fetch(request);

    const target = new URL(url.pathname + url.search, ORIGIN);

    // Host must be the origin's own name: its nginx vhost and TLS certificate
    // are both issued for new.*, and Next builds absolute URLs from the host it
    // is given.
    const headers = new Headers(request.headers);
    headers.set("Host", ORIGIN_HOST);
    // Preserve the domain the visitor actually typed, for logs and analytics.
    headers.set("X-Forwarded-Host", url.host);

    const response = await fetch(
      new Request(target, {
        method: request.method,
        headers,
        body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
        redirect: "manual",
      }),
    );

    // A redirect from the origin points at new.* - Next normalises trailing
    // slashes this way, so /lp/knee-pain/ would bounce the visitor off the live
    // domain mid-campaign. Rewrite it back to the domain they came in on.
    const location = response.headers.get("Location");
    if (location) {
      const out = new Headers(response.headers);
      out.set("Location", location.replace(new RegExp(`^https?://${ORIGIN_HOST}`), `${url.protocol}//${url.host}`));
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: out,
      });
    }

    return response;
  },
};
