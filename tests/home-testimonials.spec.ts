import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { homeReviews, HOME_REVIEWS } from "../lib/homeTestimonials";
import { homePatientVideos } from "../data/homePatientVideos";

// The patient band on the home page (client, 27 Nov 2026). Every other page
// keeps its no-testimonials rule (consult-bar-blog-order.spec.ts).

const master: { id: number; text: string; rating: number; suitableForWebsite: string | null }[] = JSON.parse(
  readFileSync(path.join(__dirname, "../data/reviews/master.json"), "utf8"),
);
const byId = new Map(master.map((r) => [r.id, r]));

/** A result or a number the band must not add in its own words. */
const CLAIM = /\b(cured?|guarantee[d]?|permanent(ly)?|miracle|pain[- ]free|\d+\s?%)/i;

test("the home reviews are 5-star, cleared for the website and shown as written", () => {
  const picks = homeReviews();
  expect(picks).toHaveLength(HOME_REVIEWS);
  for (const r of picks) {
    const row = byId.get(r.id)!;
    expect(row.rating, `${r.id}`).toBe(5);
    expect(row.suitableForWebsite, `${r.id}`).toBe("Yes");
    expect(r.text, `${r.id}: not the patient's text`).toBe(row.text.trim());
  }
  // One clinic per card while there are clinics to go round.
  expect(new Set(picks.map((r) => r.clinic)).size).toBe(picks.length);
});

test("the patient clips' cards and titles make no claim", () => {
  for (const v of homePatientVideos) {
    expect(`${v.who} ${v.about} ${v.title}`, v.id).not.toMatch(CLAIM);
  }
});

test.describe("home page", () => {
  test.beforeEach(async ({ context }) => {
    // No test visit reaches Google or YouTube.
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
  });

  test("shows the patient band in place of the old video and review bands", async ({ page }) => {
    await page.goto("/");
    const band = page.getByTestId("home-testimonials");
    await expect(band).toBeVisible();
    await expect(band.getByRole("heading", { name: "Patients, in their own words." })).toBeVisible();
    // Main's old design: right after the awards, right before the clinics,
    // where the two old bands stood. Neither old band is left on the page.
    const order = await page.locator("main > section").evaluateAll((els) =>
      els.map((e) => e.id || e.getAttribute("data-testid") || ""),
    );
    expect(order.indexOf("home-testimonials")).toBe(order.indexOf("awards") + 1);
    expect(order.indexOf("locations")).toBe(order.indexOf("home-testimonials") + 1);
    await expect(page.getByTestId("patient-reviews")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Happy Patients" })).toHaveCount(0);

    await expect(band.locator("[data-review]")).toHaveCount(HOME_REVIEWS);
    await expect(band.getByRole("img", { name: "5 out of 5 stars" })).toHaveCount(HOME_REVIEWS);
    for (const r of homeReviews()) {
      await expect(band.locator(`[data-review="${r.id}"] blockquote`)).toHaveText(r.text, { useInnerText: true });
    }

    // Click-to-load: no player before a click, then the site's lightbox.
    const cards = band.locator("[data-clip]");
    await expect(cards).toHaveCount(homePatientVideos.length);
    await expect(page.locator("iframe[src*='youtube']")).toHaveCount(0);
    await cards.first().click();
    const dialog = page.getByRole("dialog", { name: homePatientVideos[0].title });
    await expect(dialog.locator(`iframe[src*='youtube-nocookie.com/embed/${homePatientVideos[0].id}']`)).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });
});
