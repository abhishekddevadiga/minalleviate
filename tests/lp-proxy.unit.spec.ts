import { test, expect } from "@playwright/test";
import worker from "../workers/lp-proxy.js";

// Pure unit tests — no server needed. The Worker decides which paths on
// alleviatepainclinic.com come to us instead of WordPress, so a wrong answer
// either takes a live WordPress page down or sends a campaign page to a 404.

const ORIGIN = "https://new.alleviatepainclinic.com";
let seen: Request[] = [];
let reply: Response;
const realFetch = globalThis.fetch;

test.beforeEach(() => {
  seen = [];
  reply = new Response("ok");
  globalThis.fetch = (async (input: Request) => {
    seen.push(input);
    return reply;
  }) as typeof fetch;
});
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

const visit = (path: string, init?: RequestInit) =>
  worker.fetch(new Request(`https://alleviatepainclinic.com${path}`, init));

test.describe("lp-proxy Worker", () => {
  for (const path of [
    "/lp/knee-pain/",
    "/lp/knee-pain",
    "/_next/static/chunks/main.js",
    "/images/hero.jpg",
    "/api/book/",
    "/api/book",
    "/icon.png",
    "/apple-icon.png",
  ]) {
    test(`forwards ${path} to the Next origin`, async () => {
      await visit(`${path}?utm_source=google`);
      expect(seen).toHaveLength(1);
      const url = new URL(seen[0].url);
      expect(url.origin).toBe(ORIGIN);
      expect(url.pathname).toBe(path);
      expect(url.search).toBe("?utm_source=google");
    });
  }

  for (const path of ["/", "/lp/", "/lp", "/favicon.ico", "/knee-pain/", "/wp-content/uploads/a.jpg", "/api/other/"]) {
    test(`leaves ${path} with WordPress`, async () => {
      await visit(path);
      expect(seen).toHaveLength(1);
      expect(new URL(seen[0].url).origin).toBe("https://alleviatepainclinic.com");
    });
  }

  test("tells the origin which domain the visitor used", async () => {
    await visit("/lp/knee-pain/");
    expect(seen[0].headers.get("x-forwarded-host")).toBe("alleviatepainclinic.com");
  });

  test("rewrites origin redirects back onto the live domain", async () => {
    reply = new Response(null, { status: 308, headers: { Location: `${ORIGIN}/lp/knee-pain/` } });
    const res = await visit("/lp/knee-pain");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://alleviatepainclinic.com/lp/knee-pain/");
  });
});
