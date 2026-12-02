import { test, expect } from "@playwright/test";
import { conditionPages } from "../data/conditionPages";
import { AD_FLAGGED } from "../data/landingV2/adSafe";
import { LP_GOOGLE_RATING } from "../data/landingV2/record";

// Every paid landing page: the ten /lp/{condition}/ pages, the three campaign
// routes the ads already point at, and /lp-shoulder-v2/, the page the design
// was approved on, plus the /lp/ addresses of two campaign routes. All of
// them draw the v2 template in the landing chrome.
//
// The value beside each route is the tracking `page` key it had before it
// moved to the template. The reports are built on those keys, so a route that
// changes its key breaks the reports with no error anywhere.
const APPROVED = "/lp-shoulder-v2/";
const ROUTES: [route: string, pageKey: string][] = [
  // /lp/knee-pain/ is the /lp-knee-pain/ page (a rewrite in next.config.mjs).
  ...Object.keys(conditionPages).map((slug): [string, string] => [`/lp/${slug}/`, slug === "knee-pain" ? "lp-knee-pain" : slug]),
  ["/lp-knee-pain/", "lp-knee-pain"],
  ["/lp-back-pain/", "lp-back-pain"],
  ["/lp-shoulder-and-neck-pain/", "lp-shoulder-and-neck-pain"],
  // The same two campaign pages under /lp/, the only prefix the live domain
  // sends to this app. Rewrites in next.config.mjs, so the key is the page's.
  ["/lp/back-pain/", "lp-back-pain"],
  ["/lp/shoulder-and-neck-pain/", "lp-shoulder-and-neck-pain"],
  [APPROVED, "shoulder-pain"],
];

/**
 * Text the NMC advertising guidelines of 6 Oct 2026 rule out on these pages:
 * a free offer, a count of patients treated, patient reviews and videos, the
 * old "1000+" count. Case-insensitive.
 *
 * The rating itself is the client's figure, LP_GOOGLE_RATING. It went from
 * "4.8" to "4.7" on 13 Oct 2026 and back to "4.8" on 18 Oct 2026, so no
 * figure is banned here.
 */
const NMC_BANNED =
  /\bfree (?:ultrasound|body|consultation|scan)|patients treated|\d+\s+treated|google review\b|real patients|real stories|1000\+|\u2605/i;

test.describe("landing pages (v2)", () => {
  test.beforeEach(async ({ context }) => {
    // No test visit reaches Google Ads, GTM or YouTube.
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
    await context.addInitScript(() => {
      // lib/track.ts pushes each lane click here when it is an array.
      window.dataLayer = [];
      // The click below is on a tel: link. Nothing must try to dial.
      document.addEventListener("click", (e) => e.preventDefault(), true);
    });
  });

  for (const [route, pageKey] of ROUTES) {
    test(`${route} draws the v2 layout with ad-safe copy`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);

      // The template has one h1 per breakpoint and hides the other with CSS,
      // so "one h1" is one that a visitor can see.
      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect(page.getByRole("button", { name: /Book/ }).first()).toBeVisible();
      // The clinic band: one Google link per clinic, in place of the reviews.
      await expect(page.locator('main a[href^="https://www.google.com/search"]')).toHaveCount(5);

      // Everything a visitor or the Ads crawler reads: the visible text, the
      // image alt text, the WhatsApp opener and any structured data.
      const copy = await page.evaluate(() => {
        const alts = [...document.querySelectorAll("img[alt]")].map((img) => img.getAttribute("alt") ?? "");
        const openers = [...document.querySelectorAll('a[href*="wa.me"]')].map((a) =>
          decodeURIComponent(a.getAttribute("href") ?? ""),
        );
        const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map(
          (s) => s.textContent ?? "",
        );
        return [document.body.innerText, ...alts, ...openers, ...jsonLd].join("\n");
      });
      const hit = AD_FLAGGED.exec(copy);
      expect(hit && copy.slice(Math.max(0, hit.index - 60), hit.index + 60), "flagged word on the page").toBeNull();

      // The NMC rules of 6 Oct 2026: no "free" offer, no count of patients
      // treated, no patient reviews or videos, no stars. See docs/lp-classic.md.
      const nmc = NMC_BANNED.exec(copy);
      expect(nmc && copy.slice(Math.max(0, nmc.index - 60), nmc.index + 60), "NMC-banned text on the page").toBeNull();
      // Each clinic card shows its own Google score and count.
      await expect(page.locator("#clinic-ratings").getByText(/^\d+ ratings$/)).toHaveCount(5);
      await expect(page.getByText(`${LP_GOOGLE_RATING}/5 is the average Google rating`)).toBeVisible();
      await expect(page.locator("#callback").getByText(/phone call or WhatsApp/)).toHaveCount(1);

      // The route still reports under its own tracking key.
      const footerCall = page.locator('footer a[href^="tel:"]');
      await expect
        .poll(async () => {
          // Retried: the click only counts once the link has hydrated.
          await footerCall.dispatchEvent("click");
          return page.evaluate(
            () => (window.dataLayer as { event?: string; page?: string }[]).find((e) => e.event === "call_click")?.page,
          );
        })
        .toBe(pageKey);
    });
  }
});

test.describe("landing pages (v2): the header strip", () => {
  test.beforeEach(async ({ context }) => {
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
  });

  const SCAN_OFFER = "Ultrasound scanning";
  const ticker = ".apc-ticker";

  // The back and neck heroes leave the scan out, so the strip must too.
  for (const route of ["/lp/back-and-spine-pain/", "/lp-back-pain/", "/lp/neck-pain/"]) {
    test(`${route}: the header strip does not offer an ultrasound scan`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator(ticker)).toContainText("Body Composition Analysis");
      await expect(page.locator(ticker)).not.toContainText(SCAN_OFFER);
      await expect(page.locator("main section").first()).not.toContainText(/ultrasound scanning/i);
    });
  }

  test("the header strip offers nothing as free", async ({ page }) => {
    await page.goto("/lp/knee-pain/");
    await expect(page.locator(ticker)).not.toContainText(/free/i);
  });

  test("a page whose hero offers the scan keeps it in the header strip", async ({ page }) => {
    for (const route of ["/lp/knee-pain/", "/lp/headaches/", "/lp-shoulder-v2/"]) {
      await page.goto(route);
      await expect(page.locator(ticker)).toContainText(SCAN_OFFER);
    }
  });
});
