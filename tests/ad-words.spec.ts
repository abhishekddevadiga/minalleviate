import { test, expect } from "@playwright/test";
import { AD_FLAGGED } from "../data/landingV2/adSafe";

// Google Ads word guard. Only the paid landing pages (/lp*, not /lp-classic/*)
// must be ad-safe: none of the flagged words, anywhere a visitor or the crawler
// reads, metadata included. Other pages keep their original wording.

/**
 * The same two as tests/lp-pages.spec.ts: the landing routes on the v2
 * template on this branch. The rollout branch brings the other twelve.
 */
const LP_PAGES = ["/lp-knee-pain/", "/lp-shoulder-v2/"];

test.describe("ad words", () => {
  test.beforeEach(async ({ context }) => {
    // No test visit reaches Google Ads, GTM or YouTube.
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
  });

  for (const route of LP_PAGES) {
    test(`${route} has no flagged word, metadata included`, async ({ page }) => {
      expect((await page.goto(route))?.status()).toBe(200);
      const copy = await page.evaluate(() => {
        const meta = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
        const alts = [...document.querySelectorAll("img[alt]")].map((i) => i.getAttribute("alt") ?? "");
        const links = [...document.querySelectorAll('a[href*="wa.me"]')].map((a) =>
          decodeURIComponent(a.getAttribute("href") ?? ""),
        );
        const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? "");
        return [document.title, meta, document.body.innerText, ...alts, ...links, ...ld].join("\n");
      });
      const hit = AD_FLAGGED.exec(copy);
      expect(hit && copy.slice(Math.max(0, hit.index - 60), hit.index + 60), "flagged word").toBeNull();
    });
  }
});
