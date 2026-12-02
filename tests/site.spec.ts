import { test, expect, type APIRequestContext } from "@playwright/test";
import { conditionPages } from "../data/conditionPages";
import { v2Pages } from "../restructure-lp/pages";
import nextConfig from "../next.config.mjs";
import lpProxy from "../workers/lp-proxy.js";

// Site-wide checks that run twice: in CI against a local production build
// before merge, and against the live origin right after every deploy
// (playwright.deploy.config.ts). So everything here must be read-only - no
// booking is ever submitted, and third-party tags are blocked so no test visit
// lands in GA, Ads, Meta or Clarity.

const KEY_PAGES = ["/", "/knee-pain/", "/lp/knee-pain/", "/book/", "/blog/"];

/** Whether the lp-proxy Worker forwards this path from alleviatepainclinic.com to us. */
async function workerForwards(path: string) {
  const realFetch = globalThis.fetch;
  let target = "";
  globalThis.fetch = (async (req: Request) => {
    target = req.url;
    return new Response(null);
  }) as typeof fetch;
  try {
    await lpProxy.fetch(new Request(`https://alleviatepainclinic.com${path}`));
  } finally {
    globalThis.fetch = realFetch;
  }
  return !target.startsWith("https://alleviatepainclinic.com");
}

/** Fetch many paths with bounded concurrency; returns the failures. */
async function statusFailures(request: APIRequestContext, paths: string[], expected = 200) {
  const failures: string[] = [];
  const queue = [...paths];
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      for (let path = queue.shift(); path; path = queue.shift()) {
        const res = await request.get(path, { maxRedirects: 0 });
        if (res.status() !== expected) failures.push(`${res.status()} ${path}`);
      }
    }),
  );
  return failures;
}

/** Same-origin script and stylesheet URLs a page's HTML references. */
function staticAssets(html: string) {
  return [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]))];
}

test.describe("site", () => {
  test("every sitemap URL returns 200", async ({ request }) => {
    test.setTimeout(300_000);
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const paths = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(paths.length).toBeGreaterThan(100);
    expect(await statusFailures(request, paths)).toEqual([]);
  });

  test("every campaign landing page returns 200", async ({ request }) => {
    const paths = [...Object.keys(conditionPages), ...Object.keys(v2Pages)].map((slug) => `/lp/${slug}/`);
    expect(await statusFailures(request, paths)).toEqual([]);
  });

  test("landing pages only load assets the Worker forwards", async ({ request }) => {
    // alleviatepainclinic.com only forwards the Worker's paths to us; an asset
    // anywhere else 404s there while working fine on new.*. Asks the Worker
    // itself, so this can't drift from workers/lp-proxy.js.
    for (const slug of [...Object.keys(conditionPages), ...Object.keys(v2Pages)]) {
      const html = await (await request.get(`/lp/${slug}/`)).text();
      // Only what the page loads - <a> links are navigation, and WordPress
      // serves those paths on the main domain.
      const tags = [...html.matchAll(/<(?!a[\s>])[a-z]+\b[^>]*>/g)].map((m) => m[0]);
      const assets = tags.flatMap((t) => [...t.matchAll(/(?:src|href|srcset)="(\/[^"]*)"/g)].map((m) => m[1]));
      const unrouted: string[] = [];
      for (const asset of new Set(assets)) if (!(await workerForwards(asset))) unrouted.push(asset);
      expect(unrouted, `/lp/${slug}/`).toEqual([]);
    }
  });

  test("every JS and CSS chunk a key page references exists", async ({ request }) => {
    // A missing chunk is the ChunkLoadError / white-screen outage deploy.sh
    // guards against by retaining old chunks.
    for (const page of KEY_PAGES) {
      const assets = staticAssets(await (await request.get(page)).text());
      expect(assets.length, page).toBeGreaterThan(0);
      expect(await statusFailures(request, assets), page).toEqual([]);
    }
  });

  test("fixed redirects land on a live page", async ({ request }) => {
    test.setTimeout(120_000);
    const rules = (await nextConfig.redirects()) as { source: string; destination: string }[];
    // Parameterised rules can't be requested as-is; the fixed ones cover the
    // renamed pages a typo would silently 404.
    const fixed = rules.filter((r) => !/[:(*]/.test(r.source + r.destination));
    expect(fixed.length).toBeGreaterThan(20);
    const failures: string[] = [];
    for (const { source, destination } of fixed) {
      // Requested in slash form so trailingSlash's own 308 doesn't answer first.
      const res = await request.get(source.endsWith("/") ? source : `${source}/`, { maxRedirects: 0 });
      const location = res.headers()["location"] ?? "";
      if (![307, 308].includes(res.status()) || !location.endsWith(destination)) {
        failures.push(`${source} -> ${res.status()} ${location}`);
        continue;
      }
      const landed = await request.get(destination);
      if (landed.status() !== 200) failures.push(`${source} -> ${destination} is ${landed.status()}`);
    }
    expect(failures).toEqual([]);
  });

  test("slashless URLs 308 to the canonical slash form", async ({ request }) => {
    const res = await request.get("/knee-pain", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toMatch(/\/knee-pain\/$/);
  });

  test("pages send security headers and short HTML caching", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(headers["strict-transport-security"]).toContain("max-age=");
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["x-powered-by"]).toBeUndefined();
    // Year-long s-maxage on HTML lets Cloudflare serve stale chunk references.
    const sMaxAge = Number(/s-maxage=(\d+)/.exec(headers["cache-control"] ?? "")?.[1] ?? 0);
    expect(sMaxAge).toBeLessThanOrEqual(300);
  });

  test("hashed static assets are cached immutably", async ({ request }) => {
    const [asset] = staticAssets(await (await request.get("/")).text());
    const res = await request.get(asset);
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("immutable");
  });

  test("robots.txt is served and points at the sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain("Sitemap:");
  });

  test("booking endpoint is up and rejects an invalid request", async ({ request }) => {
    // Invalid on purpose: rejected before anything is stored or forwarded to
    // Pabbly, so this is safe to run against production.
    const res = await request.post("/api/book/", {
      headers: { "x-forwarded-for": "10.250.0.1", "content-type": "application/json" },
      data: { name: "Deploy check" },
    });
    expect(res.status()).toBe(400);
  });

  // /blog/ is left out: it loads ~350 images eagerly and can outlast the test
  // timeout over a slow link, which would fail deploys for no real break.
  for (const path of KEY_PAGES.filter((p) => p !== "/blog/")) {
    test(`${path} renders without a runtime error`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL!).origin;
      // Keep test visits out of analytics and ad attribution.
      await page.route("**/*", (route) =>
        route.request().url().startsWith(origin) ? route.continue() : route.abort(),
      );
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path, { waitUntil: "load" });
      expect(res?.status()).toBe(200);
      // `:visible`, because the v2 landing template has one h1 per breakpoint
      // and hides the other with CSS: the first in the markup is the phone's.
      await expect(page.locator("h1:visible").first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});
