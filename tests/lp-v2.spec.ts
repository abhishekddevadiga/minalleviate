import { test, expect } from "@playwright/test";
import { AD_FLAGGED } from "../restructure-lp/data/landing/adSafe";
import { LP_CARD_TEXT } from "../restructure-lp/data/landing/build";
import { COMPARE_PAGES, treatmentPages, v2Pages } from "../restructure-lp/pages";

// The /lp/{slug}-v2/ pages: the new design beside each old /lp/{slug}/ page.
test.describe("landing pages, new design (-v2)", () => {
  for (const [slug, page] of Object.entries(v2Pages)) {
    test(`/lp/${slug}/ shows the new design`, async ({ page: tab }) => {
      const res = await tab.goto(`/lp/${slug}/`);
      expect(res?.status()).toBe(200);
      await expect(tab.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(tab).toHaveTitle(page.title);
      await expect(tab.locator("#our-clinics")).toBeVisible();
      await expect(tab.getByText("₹800").first()).toBeVisible();
      expect(await tab.locator("body").innerText()).not.toMatch(AD_FLAGGED);
      expect(page.record.lanes.page).toMatch(/-v2$/);
    });
  }

  test("every short card text is on a card and has no flagged word", () => {
    const shown = new Map(Object.values(v2Pages).flatMap((p) => p.record.conditions?.items.map((c) => [c.name, c.desc] as const) ?? []));
    for (const [name, text] of Object.entries(LP_CARD_TEXT)) {
      expect(shown.get(name), name).toBe(text);
      expect(text, name).not.toMatch(AD_FLAGGED);
    }
  });

  test("the old page keeps the old design", async ({ page }) => {
    await page.goto("/lp/knee-pain/");
    await expect(page.locator("#our-clinics")).toHaveCount(0);
  });
});

// The designs the user picked on 28 Oct 2026 (LIVE_CHOICE): every -v2 page
// shows them with no query, and no switcher. A query still picks a variant.
test.describe("landing pages, new design (-v2): the picked designs", () => {
  // A phone: all of the /lp/ traffic, and where the clinic cards form one row.
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test.beforeEach(async ({ context }) => {
    await context.route(
      (url) => url.hostname !== "localhost",
      (route) => route.abort(),
    );
  });

  test("the compare pages are every -v2 page", () => {
    const slugs = Object.entries(v2Pages).filter(([, p]) => COMPARE_PAGES.includes(p.record.lanes.page)).map(([s]) => s);
    expect(slugs.length).toBe(Object.keys(v2Pages).length);
    expect(slugs.sort()).toEqual(Object.keys(v2Pages).sort());
  });

  for (const slug of ["knee-pain-v2", "shoulder-pain-v2", "back-pain-v2"]) {
    test(`/lp/${slug}/ draws the centre stage, the pinned first visit and the clinic row, with no switcher`, async ({ page: tab }) => {
      await tab.goto(`/lp/${slug}/`);
      await expect(tab.locator('[aria-label^="Doctors reel"]')).toHaveCount(1);
      // The flat centre stage (a scale), not the turning reel (a rotateY).
      await expect(tab.locator('[aria-label^="Doctors reel"] [data-card="0"]')).toHaveAttribute("style", /scale\(1\)/);
      await expect(tab.getByRole("button", { name: /^Step 01: / })).toHaveCount(1);
      const cards = tab.locator("#our-clinics").getByRole("listitem");
      await expect(cards).toHaveCount(5);
      await tab.locator("#our-clinics").scrollIntoViewIfNeeded();
      await expect.poll(async () => (await cards.nth(1).boundingBox())!.y - (await cards.nth(0).boundingBox())!.y).toBe(0);
      await expect(tab.getByRole("button", { name: "Compare designs" })).toHaveCount(0);
    });
  }

  test("a query still picks a variant", async ({ page: tab }) => {
    await tab.goto("/lp/knee-pain-v2/?doctors=faces&diagnosis=current");
    await expect(tab.locator('[aria-label^="Doctors reel"]')).toHaveCount(0);
    await expect(tab.getByRole("button", { name: /^Step 01: / })).toHaveCount(0);
  });

  test("an old /lp/ page keeps the current designs", async ({ page: tab }) => {
    await tab.goto("/lp/back-and-spine-pain/?doctors=reel&diagnosis=pinned");
    await expect(tab.locator("h1")).toBeVisible();
    await expect(tab.locator('[aria-label^="Doctors reel"]')).toHaveCount(0);
  });
});

// The AI images carry an "AI" mark (components/ui/AiMark.tsx); the real photos do not.
test("an AI image has the AI mark and a clinic photo has none", async ({ page: tab }) => {
  await tab.goto("/lp/neck-pain-treatment/");
  // The photo's box: the <img> and the mark are siblings in it.
  const box = (file: string) => tab.locator(`div:has(> img[src*="${file}"])`).first();
  // A condition card: the treatment cards are all real since 25 Nov 2026.
  await expect(box("cervical-radiculopathy").getByText("AI-generated image")).toHaveCount(1);
  await expect(box("igi-neck-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(box("igi-neck-square")).toHaveCount(1);
});

// The back page's exam photo was an AI image until the clinic's own photo came on 19 Nov 2026.
test("the first visit's exam photo is a clinic photo with no AI mark", async ({ page: tab }) => {
  await tab.goto("/lp/back-pain-v2/");
  const photo = tab.locator(`div:has(> img[src*="diagnosis-physical-exam-square"])`);
  await tab.getByRole("button", { name: "Step 02: Physical Examination" }).click();
  await expect(photo.first()).toBeVisible();
  await expect(photo.getByText("AI-generated image")).toHaveCount(0);
});

// The client's two SI joint ultrasound screenshots fill the back page's Special Tests step (23 Nov 2026), and no other page's.
test("the back page's Special Tests step shows both SI ultrasound scans and the knee page does not", async ({ page: tab }) => {
  await tab.goto("/lp/back-pain-v2/");
  await tab.getByRole("button", { name: "Step 04: Special Tests" }).click();
  await expect(tab.locator('img[src*="diagnosis-si-ligaments-wide"]')).toHaveCount(1);
  await expect(tab.locator('img[src*="diagnosis-si-joint-wide"]')).toHaveCount(1);
  await tab.goto("/lp/knee-pain-v2/");
  await expect(tab.locator('img[src*="diagnosis-si-"]')).toHaveCount(0);
});

test("shoulder and knee -treatment pages use real clinic and stock photos on treatment cards with no AI marks", async ({ page: tab }) => {
  const box = (file: string) => tab.locator(`div:has(> img[src*="${file}"])`).first();

  await tab.goto("/lp/shoulder-pain-treatment/");
  // Injections: the C-arm X-ray frames, not a knee photo (11 Nov 2026).
  await expect(box("pillar-injections-fluoro")).toHaveCount(1);
  await expect(box("ultrasound-guided-injection-knee-square")).toHaveCount(0);
  await expect(box("physiotherapy-shoulder-square")).toHaveCount(1);
  await expect(box("physiotherapy-shoulder-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(box("nutrition-consultation-square")).toHaveCount(1);
  await expect(box("nutrition-consultation-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(box("consultation-talk-square")).toHaveCount(1);
  await expect(box("consultation-talk-square").getByText("AI-generated image")).toHaveCount(0);
  // The client's shoulder injection photo is the "Ultrasound scanning" slide
  // (desktop slideshow + mobile carousel), with no AI mark.
  await expect(tab.locator('img[src*="shoulder-injection-ultrasound-square"]')).toHaveCount(2);
  await expect(box("shoulder-injection-ultrasound-square").getByText("AI-generated image")).toHaveCount(0);
  // The 2 Nov 2026 photos: the shoulder model slide and the Neurological Assessment step.
  await expect(tab.locator('img[src*="consult-shoulder-model-square"]')).toHaveCount(2);
  await expect(tab.locator('img[src*="physiotherapy-overhead-stretch-square"]')).toHaveCount(1);
  // The shoulder and neck page keeps the C-arm frames: the 2 Nov photos are for this page only.
  await tab.goto("/lp/shoulder-and-neck-pain-treatment/");
  await expect(box("pillar-injections-fluoro")).toHaveCount(1);
  await expect(tab.locator('img[src*="consult-shoulder-model-square"]')).toHaveCount(0);

  await tab.goto("/lp/knee-pain-treatment/");
  // The 2 Nov 2026 knee photo on the consult slide (desktop slideshow + mobile carousel).
  await expect(tab.locator('img[src*="consult-knee-model-square"]')).toHaveCount(2);
  // Injections: a knee X-ray (17 Nov 2026). The knee scan photo is the "Ultrasound scanning" slide.
  await expect(box("knee-xray-square")).toHaveCount(1);
  await expect(box("knee-xray-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(tab.locator('img[src*="ultrasound-guided-injection-knee-square"]')).toHaveCount(2);
  await expect(box("physiotherapy-knee-square")).toHaveCount(1);
  await expect(box("physiotherapy-knee-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(box("nutrition-consultation-square")).toHaveCount(1);
  await expect(box("nutrition-consultation-square").getByText("AI-generated image")).toHaveCount(0);
  await expect(box("consultation-talk-square")).toHaveCount(1);
  await expect(box("consultation-talk-square").getByText("AI-generated image")).toHaveCount(0);
  // Verify knee page does NOT have ultrasound-scanning-shoulder-square
  await expect(tab.locator('img[src*="ultrasound-scanning-shoulder-square"]')).toHaveCount(0);
});

test("elbow and generic -treatment pages show X-rays or a scan on the injection card, not the injection photo", async ({ page: tab }) => {
  const box = (file: string) => tab.locator(`div:has(> img[src*="${file}"])`).first();
  await tab.goto("/lp/elbow-pain-treatment/");
  await expect(box("igi-elbow-scan-square")).toHaveCount(1);
  // The client's elbow ultrasound photo is the "Ultrasound scanning" slide (17 Nov 2026).
  await expect(tab.locator('img[src*="ultrasound-elbow-square"]')).toHaveCount(2);
  for (const page of ["/lp/chronic-pain-treatment/", "/lp/pain-treatment/"]) {
    await tab.goto(page);
    await expect(box("igi-generic-xray-square")).toHaveCount(1);
  }
  await expect(tab.locator('img[src*="shoulder-injection-ultrasound-square"]')).toHaveCount(0);
});

test("back and hip -treatment pages use the client's physiotherapy photos, with no AI mark", async ({ page: tab }) => {
  const box = (file: string) => tab.locator(`div:has(> img[src*="${file}"])`).first();
  for (const [slug, file] of [["back-and-spine-pain", "physiotherapy-back-needling-square"], ["hip-pain", "physiotherapy-wall-squat-hip-square"]]) {
    await tab.goto(`/lp/${slug}-treatment/`);
    const photo = box(file);
    await expect(photo).toHaveCount(1);
    await expect(photo.getByText("AI-generated image")).toHaveCount(0);
  }
});

// The -treatment pages (28 Oct 2026): each -v2 page with the doctors as a
// grid, each photo as wide as the text under it.
test.describe("landing pages, -treatment: the doctors grid", () => {
  test("there is a -treatment page for every -v2 page, with its own tracking key", () => {
    expect(Object.keys(treatmentPages).sort()).toEqual(Object.keys(v2Pages).map((s) => s.replace(/-v2$/, "-treatment")).sort());
    for (const p of Object.values(treatmentPages)) expect(p.record.lanes.page).toMatch(/-treatment$/);
  });

  test("an old -v3 url redirects to its -treatment page", async ({ page: tab }) => {
    await tab.goto("/lp/back-and-spine-pain-v3/");
    expect(new URL(tab.url()).pathname).toBe("/lp/back-and-spine-pain-treatment/");
  });

  for (const width of [390, 1440]) {
    test(`/lp/knee-pain-treatment/ draws the grid, each photo as wide as its column, at ${width}px`, async ({ page: tab }) => {
      await tab.setViewportSize({ width, height: 900 });
      const res = await tab.goto("/lp/knee-pain-treatment/");
      expect(res?.status()).toBe(200);
      await expect(tab.locator('[aria-label^="Doctors reel"]')).toHaveCount(0);
      const cards = tab.locator("section", { has: tab.getByRole("heading", { name: "Dr. Swagatesh Bastia" }) }).locator("[data-stagger] > div");
      await expect(cards).toHaveCount(8);
      const [card, photo] = await cards.first().evaluate((c) => [c.getBoundingClientRect().width, c.firstElementChild!.getBoundingClientRect().width]);
      expect(Math.abs(card - photo)).toBeLessThan(1);
      // The -v2 page keeps the centre stage.
      await tab.goto("/lp/knee-pain-v2/");
      await expect(tab.locator('[aria-label^="Doctors reel"]')).toHaveCount(1);
    });
  }
});

test("a landing page's thank-you page is served under /lp/, the path the live domain forwards", async ({ page: tab }) => {
  const res = await tab.goto("/lp/thank-you/?from=%2Flp%2Fshoulder-pain-treatment%2F");
  expect(res?.status()).toBe(200);
  await expect(tab.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(tab).toHaveURL(/\/lp\/thank-you\//);
});

// The client's sheet of 25 Nov 2026: a real photo in every treatment card,
// first-visit step and consultation slide of these seven pages, and no photo
// twice on one page. The consultation slides are drawn twice (desktop
// slideshow and phone carousel), so each must show exactly twice there.
//
// Two crops of one scene have two urls, so a url check misses them (review of
// 25 Nov 2026). Each group below is one session of one shoot: the same people
// in the same room. A page may show one file of a group, never two.
const SAME_SCENE = {
  "the seated patient's shoulder and neck session (SLN_3639 to SLN_3654)": [
    "/images/clinic/diagnosis-upper-limb-exam-20261125-square.webp",
    "/images/clinic/diagnosis-neck-exam-square.webp",
    "/images/clinic/diagnosis-neck-scan-square.webp",
    "/images/clinic/ultrasound-neck-scan-square.webp",
    "/images/clinic/diagnosis-shoulder-exam-square.webp",
    "/images/clinic/ultrasound-scanning-shoulder-square.webp",
  ],
  "the doctor at the C-arm over a draped patient (DSC04288 to DSC04349)": [
    "/images/clinic/c-arm-guided-procedure-square.webp",
    "/images/clinic/back-injection-c-arm-square.webp",
  ],
  // Two of the client's hand photos of 1 Dec 2026 are new cuts of older files.
  "the hand X-ray on a monitor": [
    "/images/clinic/imaging-hand-square.webp",
    "/images/clinic/hand-wrist-xray-screen-square-20261201b.webp",
  ],
  "the C-arm frame of the wrist with the needle": [
    "/images/clinic/igi-hand-square.webp",
    "/images/clinic/wrist-fluoroscopy-needle-square-20261201b.webp",
  ],
};
/** The client's photos of 1 Dec 2026, by page: each in the slot the client named. */
const CLIENT_DEC01: Record<string, string[]> = {
  headaches: ["/images/clinic/rfa-headache-square-20261201b.webp"],
  "neck-pain": ["/images/clinic/emg-electrodes-square-20261201b.webp"],
  "hand-and-wrist-pain": [
    "/images/clinic/wrist-xray-front-square-20261201b.webp",
    "/images/clinic/wrist-xray-film-square-20261201b.webp",
    "/images/clinic/hand-wrist-xray-screen-square-20261201b.webp",
    "/images/clinic/wrist-fluoroscopy-needle-square-20261201b.webp",
  ],
};
/**
 * Files the review of 25 Nov 2026 took off these pages: the C-arm frame that
 * repeated the RFA card, the neck scan with a legible RFA poster (on the
 * headache page), and the wrist contrast X-ray of unproven source.
 */
const REMOVED_NOV25 = [
  "/images/clinic/rfa-c-arm-procedure-20261125-square.webp",
  "/images/clinic/special-tests-hand-contrast-20261125-square.webp",
];
const NOV25_PAGES = ["hip-pain", "shoulder-pain", "elbow-pain", "headaches", "neck-pain", "foot-and-ankle-pain", "hand-and-wrist-pain"];
for (const slug of NOV25_PAGES) {
  test(`/lp/${slug}-treatment/ shows real photos, none twice`, async ({ page: tab }) => {
    await tab.goto(`/lp/${slug}-treatment/`);
    const treatments = tab.locator("section").filter({ has: tab.getByRole("heading", { name: /approach/i }) });
    const steps = tab.locator("section#first-visit");
    const consult = tab.locator("section#callback");
    /** The site image paths in a band: next/image puts the path in its `url` parameter. */
    const paths = (band: typeof steps) =>
      band.locator("img").evaluateAll((imgs) =>
        imgs
          .map((i) => i.getAttribute("src") ?? "")
          .map((src) => new URL(src, location.href).searchParams.get("url") ?? src)
          .filter((p) => p.startsWith("/images/")),
      );
    const cards = await paths(treatments);
    const stepPhotos = await paths(steps);
    const drawn = await paths(consult);
    const slides = [...new Set(drawn)];
    expect(drawn, "each slide drawn once per design").toHaveLength(2 * slides.length);
    expect(cards).toHaveLength(5);
    expect(stepPhotos).toHaveLength(5);
    const all = [...cards, ...stepPhotos, ...slides];
    expect(new Set(all).size, all.join("\n")).toBe(all.length);
    for (const [scene, files] of Object.entries(SAME_SCENE)) {
      const hits = all.filter((p) => files.includes(p));
      expect(hits.length, `one scene twice, ${scene}: ${hits.join(", ")}`).toBeLessThanOrEqual(1);
    }
    for (const gone of REMOVED_NOV25) expect(all).not.toContain(gone);
    if (slug === "headaches") expect(all).not.toContain("/images/clinic/ultrasound-neck-scan-square.webp");
    for (const band of [treatments, steps, consult]) await expect(band.getByText("AI-generated image")).toHaveCount(0);
    // The headache page has the client's RFA photo (1 Dec 2026). No RFA photo
    // came for the others, so the nearest real one (restructure-lp/data/landing/photos.ts).
    if (slug === "headaches") expect(cards).toContain("/images/clinic/rfa-headache-square-20261201b.webp");
    else expect(cards).toContain("/images/clinic/rfa-procedure-room-20261125-square.webp");
    for (const file of CLIENT_DEC01[slug] ?? []) expect(all).toContain(file);
    // The shared Physical Examination photo, a leg on a couch: each of these pages has its own.
    expect(stepPhotos).not.toContain("/images/clinic/diagnosis-examination-square.webp");
  });
}
