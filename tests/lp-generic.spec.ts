import { test, expect } from "@playwright/test";
import { AD_FLAGGED } from "../restructure-lp/data/landing/adSafe";
import { concernOptions } from "../restructure-lp/data/concernOptions";
import { treatmentPages, v2Pages } from "../restructure-lp/pages";

const NMC_BANNED =
  /\bfree (?:ultrasound|body|consultation|scan)|patients treated|\d+\s+treated|google review\b|real patients|real stories|1000\+|\u2605/i;

const ROUTES = [
  { path: "/lp/pain-treatment/", pageKey: "lp-pain-treatment", callbackKey: "lp_pain_treatment" },
  { path: "/lp/pain-clinic-treatment/", pageKey: "lp-pain-clinic-treatment", callbackKey: "lp_pain_clinic_treatment" },
  { path: "/lp/pain-v2/", pageKey: "lp-pain-v2", callbackKey: "lp_pain_v2" },
];

test.describe("Generic Ad Landing Pages (/lp/pain-*)", () => {
  test.beforeEach(async ({ context }) => {
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
    await context.addInitScript(() => {
      window.dataLayer = [];
    });
  });

  for (const { path, pageKey, callbackKey } of ROUTES) {
    test(`${path} loads with 200, valid metadata, 0 console errors, 0 broken images, and ad-safe copy`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });

      const failedImageRequests: string[] = [];
      page.on("response", (res) => {
        const url = res.url();
        if ((url.includes("/_next/image") || url.includes("/images/")) && res.status() >= 400) {
          failedImageRequests.push(`${url} returned HTTP ${res.status()}`);
        }
      });

      const res = await page.goto(path);
      expect(res?.status()).toBe(200);

      // noindex robots tag for ad campaign page
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

      // h1 lead & accent visible
      const h1 = page.locator("h1:visible");
      await expect(h1).toHaveCount(1);
      await expect(h1).toContainText("Living With Joint, Back or Nerve Pain?");
      await expect(h1).toContainText("Specialist Pain Relief Without Surgery.");

      // Check ad safety and NMC compliance over entire text, alts, and script tags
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

      const adHit = AD_FLAGGED.exec(copy);
      expect(adHit && copy.slice(Math.max(0, adHit.index - 60), adHit.index + 60), "AD_FLAGGED hit").toBeNull();

      const nmcHit = NMC_BANNED.exec(copy);
      expect(nmcHit && copy.slice(Math.max(0, nmcHit.index - 60), nmcHit.index + 60), "NMC_BANNED hit").toBeNull();

      // Scroll to trigger lazy loading and verify 0 broken image requests
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForLoadState("networkidle");
      expect(failedImageRequests, "broken images found").toEqual([]);

      // Console errors check (ignoring aborted external network requests)
      const fatalErrors = consoleErrors.filter((e) => !e.includes("net::ERR_FAILED"));
      expect(fatalErrors, "fatal console errors").toEqual([]);

      // Check tracking page key in route
      const slug = path.replace(/^\/lp\/|\/$/g, "");
      const registered = treatmentPages[slug] ?? v2Pages[slug];
      expect(registered?.record.lanes.page).toBe(pageKey);
      expect(registered?.record.callbackPage).toBe(callbackKey);
    });
  }

  test("Desktop view (1440px): all sections render with correct card counts and data", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/lp/pain-treatment/");

    // Hero chips & stats (targeting visible elements in desktop hero)
    const desktopHero = page.locator(".max-\\[900px\\]\\:hidden");
    await expect(desktopHero.getByText("Ultrasound scanning")).toBeVisible();
    await expect(desktopHero.getByText("30–45 minute consultation")).toBeVisible();
    await expect(desktopHero.getByText("Outpatient care")).toBeVisible();
    await expect(desktopHero.getByText("2019")).toBeVisible();
    await expect(desktopHero.getByText("Bengaluru clinics")).toBeVisible();

    // 4 Why Us points (rendered as paragraphs in the reassurance strip)
    await expect(page.getByText("Fast relief")).toBeVisible();
    await expect(page.getByText("Image-guided precision")).toBeVisible();
    await expect(page.getByText("Stay mobile")).toBeVisible();
    await expect(page.getByText("Same-day, walk-in walk-out treatment")).toBeVisible();

    // Consultation section
    await expect(page.getByText("₹800").first()).toBeVisible();
    await expect(page.getByText("Diagnosis and treatment recommendations").first()).toBeVisible();

    // 5 Treatment pillars
    await expect(page.getByRole("heading", { name: "Our Approach to Non-Surgical Pain Treatment" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Image-guided injections" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Physiotherapy" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Nutrition" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Clinical psychology" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Radiofrequency ablation" })).toBeVisible();

    // 9 Condition cards
    await expect(page.getByRole("heading", { name: "Conditions we treat without surgery" })).toBeVisible();
    const conditionTitles = [
      "Back & Spine Pain",
      "Sciatica & Nerve Pain",
      "Knee Pain & Osteoarthritis",
      "Shoulder Pain & Frozen Shoulder",
      "Neck Pain & Cervical Spondylosis",
      "Hip Pain, Bursitis & Arthritis",
      "Foot, Heel & Ankle Pain",
      "Elbow, Hand & Wrist Pain",
      "Headaches, Migraine & Chronic Pain",
    ];
    for (const title of conditionTitles) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }

    // 5 Diagnosis steps
    await expect(page.getByRole("heading", { name: "How We Diagnose the Root Cause of Your Pain" })).toBeVisible();
    await expect(page.getByText("Clinical History").first()).toBeVisible();
    await expect(page.getByText("Physical Examination").first()).toBeVisible();
    await expect(page.getByText("Neurological Assessment").first()).toBeVisible();
    await expect(page.getByText("Special Tests").first()).toBeVisible();
    await expect(page.getByText("Review of Existing Scans").first()).toBeVisible();

    // Comparison table
    await expect(page.getByText("Non-surgical care vs. surgery")).toBeVisible();
    await expect(page.locator("dt", { hasText: /^Hospital stay$/ })).toBeVisible();
    await expect(page.getByText("Same-day, walk-in walk-out").first()).toBeVisible();

    // 6 Warning cards (including emergency care callout)
    await expect(page.getByRole("heading", { name: /When to See a Pain Specialist Promptly/i })).toBeVisible();
    await expect(page.getByText("Seek emergency care")).toBeVisible();

    // 8 Doctors in grid
    await expect(page.getByText("Dr. Roshan Adappa").first()).toBeVisible();
    await expect(page.getByText("Dr. Sitara A Y").first()).toBeVisible();
    await expect(page.getByText("Dr. Swagatesh Bastia").first()).toBeVisible();

    // Awards band
    await expect(page.getByRole("heading", { name: "Awards received by the clinic" })).toBeVisible();
    await expect(page.getByText("Millennium Brilliance Award").first()).toBeVisible();

    // 6 FAQs
    await expect(page.getByText("What conditions do you treat without surgery?")).toBeVisible();
    await expect(page.getByText("What happens during the ₹800 first consultation?")).toBeVisible();
    await expect(page.getByText("How do image-guided injections and radiofrequency ablation work?")).toBeVisible();
    await expect(page.getByText("How is Alleviate different from taking painkillers or physiotherapy alone?")).toBeVisible();
    await expect(page.getByText("Will I need a hospital stay or bed rest?")).toBeVisible();
    await expect(page.getByText("Which Bengaluru locations can I visit?")).toBeVisible();

    // 5 Clinic locations map
    await expect(page.locator("#our-clinics")).toBeVisible();
    await expect(page.locator("#our-clinics").getByRole("listitem")).toHaveCount(5);

    // Closing CTA
    await expect(page.getByText("Book a consultation with our pain specialists at any of our 5 Bengaluru clinics")).toBeVisible();
  });

  test("Mobile view (390px): renders clean layout without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/lp/pain-treatment/");

    const h1 = page.locator("h1:visible");
    await expect(h1).toBeVisible();
    await expect(h1).toContainText("Living With Joint, Back or Nerve Pain?");

    // Check no horizontal document overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);

    // Bottom mobile CTA bar is present
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(page.getByRole("button", { name: /Book/i }).first()).toBeVisible();
  });

  test("Booking Modal opens with Back Pain preselected and lists all 11 options", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/lp/pain-treatment/");

    const bookBtn = page.getByRole("button", { name: "Book Non-Surgical Consultation →" }).first();
    await bookBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const concernSelect = dialog.locator('select[name="concern"]');
    await expect(concernSelect).toBeVisible();
    await expect(concernSelect).toHaveValue("Back Pain");

    const options = await concernSelect.locator("option").allTextContents();
    for (const opt of concernOptions) {
      expect(options).toContain(opt);
    }
    expect(options.length).toBe(11);
  });
});
