import { test, expect } from "@playwright/test";
import { AD_FLAGGED } from "../restructure-lp/data/landing/adSafe";

// The client's meeting of 21 Nov 2026, the parts on main: the review band and
// patient videos on the sub-condition, home and landing pages, and the foot of
// a sub-condition page in the order locations, blog links, FAQ.

// One page of each sub-condition layout: the article layout and the client's
// signed-off layout (data/innerPageLayout.ts).
const ARTICLE_PAGE = "/knee-pain/knee-osteoarthritis/";
const RICH_PAGE = "/back-and-spine-pain/degenerative-disc-disease/";

/** The two campaign pages whose ads are running, in every route they answer on. */
const ADS_RUNNING_LPS = [
  "/lp-knee-pain/",
  "/lp/knee-pain/",
  "/lp/knee-pain-v2/",
  "/lp/knee-pain-treatment/",
  "/lp-shoulder-and-neck-pain/",
  "/lp/shoulder-and-neck-pain/",
  "/lp/shoulder-and-neck-pain-v2/",
  "/lp/shoulder-and-neck-pain-treatment/",
];

/** Landing pages that get the band: the plain template and both restructure routes. */
const LP_WITH_BAND = ["/lp/hip-pain/", "/lp/hip-pain-v2/", "/lp/back-pain-v2/", "/lp/back-pain-treatment/", "/lp/pain-v2/"];

test.beforeEach(async ({ context }) => {
  // No test visit reaches Google, GTM or YouTube.
  await context.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

test.describe("the foot of a sub-condition page", () => {
  for (const path of [ARTICLE_PAGE, RICH_PAGE]) {
    test(`${path} runs locations, blog links, FAQ`, async ({ page }) => {
      await page.goto(path);
      const y = async (sel: string | import("@playwright/test").Locator) => {
        const box = await (typeof sel === "string" ? page.locator(sel).first() : sel).boundingBox();
        expect(box, String(sel)).not.toBeNull();
        return box!.y + (await page.evaluate(() => window.scrollY));
      };
      const locations = await y("#locations");
      const blog = await y('[data-testid="blog-links"]');
      const faq = await y(page.getByRole("heading", { name: /^Frequently asked questions$/i }));
      expect(locations).toBeLessThan(blog);
      expect(blog).toBeLessThan(faq);
      // Three blog links, each to a post.
      await expect(page.getByTestId("blog-links").locator('a[href^="/blog/"]')).toHaveCount(3);
    });

    test(`${path} has the patient reviews band`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: /Real .* Relief\. Real Stories\./ })).toBeVisible();
    });
  }

  test("no clip plays twice on one article page", async ({ page }) => {
    await page.goto("/neck-pain/neck-pain-injury/");
    const srcs = await page.locator("img[src*='/vi/']").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src));
    const ids = srcs.map((u) => decodeURIComponent(u).match(/\/vi\/([\w-]{11})\//)?.[1] ?? u);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("the article layout shows patient videos under the reviews", async ({ page }) => {
    await page.goto(ARTICLE_PAGE);
    const reviews = page.getByTestId("patient-reviews");
    const videos = page.getByRole("button", { name: /./ }).filter({ has: page.locator("img[alt]") });
    const heading = page.getByRole("heading", { name: /Watch Their .* Recovery/ });
    await expect(heading).toBeVisible();
    expect(await videos.count()).toBeGreaterThan(0);
    const y = async (l: import("@playwright/test").Locator) => (await l.boundingBox())!.y;
    expect(await y(reviews)).toBeLessThan(await y(heading));
    // No consult form or glance cards on main: those are restructure-only.
    await expect(page.getByTestId("consult-bar")).toHaveCount(0);
    await expect(page.locator("[data-kind], [data-placeholder]")).toHaveCount(0);
  });
});

test.describe("home page", () => {
  // The old reviews band gave way to the patient band (27 Nov 2026), which
  // tests/home-testimonials.spec.ts covers in full.
  test("shows reviews picked from the master sheet", async ({ page }) => {
    await page.goto("/");
    const band = page.getByTestId("home-testimonials");
    await expect(band.locator("[data-review] blockquote")).toHaveCount(4);
  });
});

test.describe("testimonial band on the landing pages", () => {
  for (const path of ADS_RUNNING_LPS) {
    test(`${path} has no testimonial band (ads running)`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      await expect(page.getByTestId("lp-testimonials")).toHaveCount(0);
    });
  }

  for (const path of LP_WITH_BAND) {
    test(`${path} has the band, with ad-safe reviews`, async ({ page }) => {
      await page.goto(path);
      const band = page.getByTestId("lp-testimonials");
      await expect(band).toHaveCount(1);
      await expect(band.locator("figure")).toHaveCount(3);
      // Patient clips under the reviews: YouTube thumbnails only, three at most.
      const clips = band.locator("button");
      expect(await clips.count()).toBeLessThanOrEqual(3);
      const text = await band.innerText();
      const hit = AD_FLAGGED.exec(text);
      expect(hit && text.slice(Math.max(0, hit.index - 40), hit.index + 40), "flagged word in a review").toBeNull();
    });
  }
});
