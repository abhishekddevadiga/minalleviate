import { test, expect, type Page } from "@playwright/test";
import { AD_FLAGGED } from "../restructure-lp/data/landing/adSafe";

// The card variants of the doctors, conditions and treatments sections on the
// compare pages (LP-VARIANTS-PLAN.md, "cards session" and "Round 2"). Phone
// first: all the /lp/ traffic is on phones.
//
// Every URL names its motion (`motion=off` or `motion=auto`): the default
// changes from off to auto in round 2, and these tests must pass on both sides.
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ context }) => {
  await context.route(
    (url) => url.hostname !== "localhost",
    (route) => route.abort(),
  );
});

const carousel = (tab: Page) => tab.locator('[aria-roledescription="carousel"]');
const chips = (tab: Page) => tab.locator('[role="group"]:has(> button[aria-pressed])');
const slide = (tab: Page, n: number) => carousel(tab).locator(`[aria-roledescription="slide"][aria-label^="${n} of"]`);
/** The dot of the card in the centre, read from its label. */
const centre = (tab: Page) => carousel(tab).locator("button[aria-current]").getAttribute("aria-label");
/** The name on the chosen chip. */
const chosen = (tab: Page) => chips(tab).locator("button[aria-pressed=true]").innerText();
/** Brings a row to the middle of the screen, at once (the page scrolls smoothly otherwise). */
const show = async (tab: Page, row = carousel(tab)) => {
  await row.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
};

for (const slug of ["knee-pain-v2", "shoulder-pain-v2"]) {
  test.describe(`/lp/${slug}/ card variants`, () => {
    for (const key of ["doctors", "conditions", "treatments"]) {
      test(`${key}=carousel3d draws one 3D carousel with a dot for each card`, async ({ page: tab }) => {
        await tab.goto(`/lp/${slug}/?${key}=carousel3d&motion=off`);
        await expect(carousel(tab)).toHaveCount(1);
        // The loop's two extra copies are not slides: they are hidden from the reader.
        const slides = await carousel(tab).locator('[aria-roledescription="slide"]').count();
        expect(slides).toBeGreaterThan(2);
        await expect(carousel(tab).locator("button[aria-label^='Show']")).toHaveCount(slides);
        expect(await tab.locator("body").innerText()).not.toMatch(AD_FLAGGED);
        // Nothing runs past the screen edge: the row is full-bleed, the band clips it.
        expect(await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      });
    }

    for (const key of ["conditions", "treatments"]) {
      test(`${key}=chips shows one card, and a tap on a name changes it and brings it to the front`, async ({ page: tab }) => {
        await tab.goto(`/lp/${slug}/?${key}=chips&motion=off`);
        const row = chips(tab);
        await expect(row).toHaveCount(1);
        const names = (await row.getByRole("button").allInnerTexts()).map((t) => t.trim());
        const first = row.getByRole("button", { name: names[0], exact: true });
        const second = row.getByRole("button", { name: names[1], exact: true });
        await expect(first).toHaveAttribute("aria-pressed", "true");
        // Only the chosen card is visible: one heading of the second name, hidden.
        await expect(tab.getByRole("heading", { name: names[1], exact: true })).toBeHidden();
        await second.click();
        await expect(second).toHaveAttribute("aria-pressed", "true");
        await expect(first).toHaveAttribute("aria-pressed", "false");
        await expect(tab.getByRole("heading", { name: names[1], exact: true })).toBeVisible();
        // A queue: the chosen chip leads the row, the one before it went to the end.
        const order = (await row.getByRole("button").allInnerTexts()).map((t) => t.trim());
        expect(order[0]).toBe(names[1]);
        expect(order[order.length - 1]).toBe(names[0]);
        expect(await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      });
    }

    test("doctors=faces: a tap on a face shows that doctor's registration", async ({ page: tab }) => {
      await tab.goto(`/lp/${slug}/?doctors=faces&motion=off`);
      const face = chips(tab).getByRole("button", { name: "Dr. Swagatesh Bastia" });
      await face.click();
      await expect(face).toHaveAttribute("aria-pressed", "true");
      await expect(tab.getByText("SMC/NMR registration no. 0001135")).toBeVisible();
    });

    test("doctors=stack: Next brings the first doctor up, and a tap shows the qualifications", async ({ page: tab }) => {
      await tab.goto(`/lp/${slug}/?doctors=stack&motion=off`);
      const stack = tab.locator('[aria-roledescription="card stack"]');
      await expect(stack).toHaveCount(1);
      await stack.getByRole("button", { name: "Next" }).click();
      await stack.getByRole("button", { name: "Dr. Swagatesh Bastia: show qualifications" }).click();
      // The desktop's text beside the deck is in the page too, hidden on a phone.
      await expect(tab.getByText("SMC/NMR registration no. 0001135").filter({ visible: true })).toHaveCount(1);
    });
  });
}

test("doctors=carousel3d: the team photo comes first, and a tap on a doctor shows the registration", async ({ page: tab }) => {
  await tab.goto("/lp/knee-pain-v2/?doctors=carousel3d&motion=off");
  await expect(slide(tab, 1)).toHaveAttribute("aria-label", /The team$/);
  await carousel(tab).getByRole("button", { name: "Show Dr. Swagatesh Bastia" }).click();
  await expect.poll(() => centre(tab)).toBe("Show Dr. Swagatesh Bastia");
  await slide(tab, 2).getByRole("button", { name: /show qualifications/ }).click();
  await expect(slide(tab, 2).getByText("SMC/NMR registration no. 0001135")).toBeVisible();
  // The videos are one sideways row on a phone: the three cards share a top.
  const band = tab.locator("section", { has: carousel(tab) });
  const tops = await band.getByRole("button").filter({ has: tab.locator(".aspect-video") }).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops.length).toBeGreaterThan(1);
  expect(new Set(tops).size).toBe(1);
});

test.describe("the 3D carousel loops", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test("Next on the last card goes one step on to the first, not back across the row", async ({ page: tab }) => {
    await tab.goto("/lp/knee-pain-v2/?treatments=carousel3d&motion=off");
    await show(tab);
    const dots = carousel(tab).locator("button[aria-label^='Show']");
    const labels = await dots.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
    await dots.last().click();
    await expect.poll(() => centre(tab)).toBe(labels[labels.length - 1]);
    // Let the move settle, so the row is back in its middle copy.
    await tab.waitForTimeout(600);
    const track = carousel(tab).locator(".snap-x");
    const start = await track.evaluate((t) => t.scrollLeft);
    // Every scroll position of the move, until it ends.
    const moves = track.evaluate(
      (t) =>
        new Promise<number[]>((done) => {
          const seen: number[] = [];
          const t0 = performance.now();
          const tick = () => {
            seen.push(t.scrollLeft);
            if (performance.now() - t0 < 1500) requestAnimationFrame(tick);
            else done(seen);
          };
          requestAnimationFrame(tick);
        }),
    );
    await carousel(tab).getByRole("button", { name: "Next" }).click();
    const seen = await moves;
    await expect.poll(() => centre(tab)).toBe(labels[0]);
    // Forward by about one card first. The jump back by one copy at the end
    // shows the same picture, so it is not a move the reader sees.
    const peak = Math.max(...seen);
    const card = await slide(tab, 1).evaluate((s) => s.getBoundingClientRect().width);
    expect(peak - start).toBeGreaterThan(card * 0.8);
    expect(peak - start).toBeLessThan(card * 1.2);
    // After the jump, the real first card sits in the centre.
    await expect
      .poll(() => slide(tab, 1).evaluate((s) => Math.abs(s.getBoundingClientRect().left + s.getBoundingClientRect().width / 2 - window.innerWidth / 2)))
      .toBeLessThan(4);
  });
});

test.describe("motion=auto", () => {
  test("advances the carousel with a filling dot, pauses at a touch, and moves again after 6 s", async ({ page: tab }) => {
    test.setTimeout(60_000);
    await tab.goto("/lp/knee-pain-v2/?treatments=carousel3d&motion=auto");
    await show(tab);
    await expect(carousel(tab).locator("button[aria-current] [data-progress]")).toHaveCount(1);
    const first = await centre(tab);
    await expect.poll(() => centre(tab), { timeout: 8000 }).not.toBe(first);
    // A touch on the row pauses it: no fill, and it stays.
    const now = await centre(tab);
    await carousel(tab).dispatchEvent("pointerdown");
    await expect(carousel(tab).locator("[data-progress]")).toHaveCount(0);
    await tab.waitForTimeout(5000);
    expect(await centre(tab)).toBe(now);
    // Six quiet seconds, then the wait for the next card again.
    await expect(carousel(tab).locator("[data-progress]")).toHaveCount(1, { timeout: 4000 });
    await expect.poll(() => centre(tab), { timeout: 8000 }).not.toBe(now);
  });

  test("advances the chips as a queue: the next chip comes to the front", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?conditions=chips&motion=auto");
    await show(tab, chips(tab));
    const names = (await chips(tab).getByRole("button").allInnerTexts()).map((t) => t.trim());
    await expect(chips(tab).locator("button[aria-pressed=true] [data-progress]")).toHaveCount(1);
    await expect.poll(() => chosen(tab), { timeout: 8000 }).toBe(names[1]);
    expect((await chips(tab).getByRole("button").first().innerText()).trim()).toBe(names[1]);
  });

  test("advances the faces with a ring on the chosen face", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=faces&motion=auto");
    await show(tab, chips(tab));
    await expect(chips(tab).locator("button[aria-pressed=true] svg circle")).toHaveCount(1);
    await expect.poll(() => chips(tab).locator("button[aria-pressed=true]").getAttribute("aria-label"), { timeout: 8000 }).toBe("Dr. Swagatesh Bastia");
  });

  test("advances the doctors' stack with a filling bar, and a touch pauses it", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=stack&motion=auto");
    const stack = tab.locator('[aria-roledescription="card stack"]');
    await show(tab, stack);
    // The counter, not the text: every card of the deck is in the page, in a fixed order.
    const count = () => stack.locator("[aria-live]").innerText();
    expect(await count()).toMatch(/^1 \//);
    await expect(stack.locator("[data-progress]")).toHaveCount(1);
    await expect.poll(count, { timeout: 8000 }).toMatch(/^2 \//);
    await stack.dispatchEvent("pointerdown");
    await expect(stack.locator("[data-progress]")).toHaveCount(0);
  });

  test("keeps the chosen chip's name readable all through a change and its fill", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?treatments=chips&motion=auto");
    const row = chips(tab);
    await show(tab, row);
    // WCAG contrast of the chosen chip's text on its background, and on the fill.
    const contrasts = () =>
      row.locator("button[aria-pressed=true]").evaluate((b) => {
        const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const lum = (c: string) => {
          const [r, g, bl] = rgb(c).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
        };
        const ratio = (a: string, c: string) => {
          const [hi, lo] = [lum(a), lum(c)].sort((x, y) => y - x);
          return (hi + 0.05) / (lo + 0.05);
        };
        const text = getComputedStyle(b.querySelector("span:not([data-progress])")!).color;
        const fill = b.querySelector("[data-progress]");
        return [ratio(text, getComputedStyle(b).backgroundColor), fill ? ratio(text, getComputedStyle(fill).backgroundColor) : 21];
      });
    // The fill: the name crosses from the chip's colour onto the fill's as it grows.
    await expect(row.locator("button[aria-pressed=true] [data-progress]")).toHaveCount(1);
    for (const c of await contrasts()) expect(c).toBeGreaterThanOrEqual(4.5);
    // Every animation at a tenth of its speed, as a frame-by-frame look would see it.
    const cdp = await tab.context().newCDPSession(tab);
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0.1 });
    await row.getByRole("button").nth(1).click();
    for (let i = 0; i < 5; i++) {
      for (const c of await contrasts()) expect(c).toBeGreaterThanOrEqual(4.5);
      await tab.waitForTimeout(300);
    }
  });

  test("never moves under prefers-reduced-motion", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.emulateMedia({ reducedMotion: "reduce" });
    await tab.goto("/lp/knee-pain-v2/?conditions=carousel3d&motion=auto");
    await show(tab);
    const first = await centre(tab);
    await tab.waitForTimeout(5500);
    expect(await centre(tab)).toBe(first);
    await expect(carousel(tab).locator("[data-progress]")).toHaveCount(0);
  });

  test("is off with motion=off", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?conditions=carousel3d&motion=off");
    await show(tab);
    const first = await centre(tab);
    await tab.waitForTimeout(5500);
    expect(await centre(tab)).toBe(first);
  });
});

test.describe("doctors=reel", () => {
  const reel = (tab: Page) => tab.locator('[aria-label^="Doctors reel"]');
  const front = (tab: Page) => reel(tab).locator('[data-card="0"]');
  /** Where the first card sits on the drum now. */
  const place = (tab: Page) => front(tab).evaluate((c) => (c as HTMLElement).style.transform);
  /**
   * On the screen, and still. The reel is swapped in after mount by the
   * query, and its section rises 36px as it scrolls in
   * (.reveal-section). A click during the rise lands with the drum sliding
   * under the mouse, and that hover holds the drum after Play.
   */
  const showReel = async (tab: Page) => {
    // The first paint is the centre stage (LIVE_CHOICE since 28 Oct 2026) with
    // the same label; the query swaps the reel in after mount. Scroll only then.
    await expect(front(tab)).toHaveAttribute("style", /rotateY/);
    await show(tab, reel(tab));
    const band = tab.locator("section.reveal-section", { has: reel(tab) });
    await expect(band).toHaveClass(/is-visible/);
    await band.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  };

  test("draws the doctors on a drum, twice for the loop, and lists them for a screen reader", async ({ page: tab }) => {
    await tab.goto("/lp/knee-pain-v2/?doctors=reel&motion=off");
    await expect(reel(tab)).toHaveCount(1);
    const doctors = await tab.locator("section", { has: reel(tab) }).locator("ul.sr-only > li").count();
    expect(doctors).toBeGreaterThan(1);
    await expect(reel(tab).locator("[data-card]")).toHaveCount(doctors * 2);
    await expect(front(tab)).toHaveAttribute("style", /rotateY/);
    expect(await tab.locator("body").innerText()).not.toMatch(AD_FLAGGED);
    expect(await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("a tap on the front doctor opens the credentials with the registration number", async ({ page: tab }) => {
    await tab.goto("/lp/shoulder-pain-v2/?doctors=reel&motion=off");
    await showReel(tab);
    // Shut, the credentials take no height (they are in the page for the hover).
    const creds = front(tab).locator("[data-creds]");
    expect(await creds.evaluate((e) => e.getBoundingClientRect().height)).toBe(0);
    await front(tab).tap();
    await expect(front(tab)).toHaveAttribute("data-open", "true");
    await expect(creds).toContainText("SMC/NMR registration no. 0001135");
    await expect.poll(() => creds.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(30);
    // A second tap shuts them.
    await front(tab).tap();
    await expect(front(tab)).not.toHaveAttribute("data-open");
  });

  test("motion=off does not turn, and has no Pause button", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=reel&motion=off");
    await showReel(tab);
    const first = await place(tab);
    await tab.waitForTimeout(2500);
    expect(await place(tab)).toBe(first);
    await expect(tab.locator("section", { has: reel(tab) }).getByRole("button", { name: "Pause" })).toHaveCount(0);
  });

  test("turns by itself, Pause stops it and Play starts it again", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=reel&motion=auto");
    await showReel(tab);
    const first = await place(tab);
    await expect.poll(() => place(tab), { timeout: 5000 }).not.toBe(first);
    const band = tab.locator("section", { has: reel(tab) });
    await band.getByRole("button", { name: "Pause" }).click();
    const paused = await place(tab);
    await tab.waitForTimeout(2000);
    expect(await place(tab)).toBe(paused);
    // The button sits outside the drum, so Play needs no 6 s wait.
    await band.getByRole("button", { name: "Play" }).click();
    await expect.poll(() => place(tab), { timeout: 3000 }).not.toBe(paused);
  });
});

test.describe("doctors=stage", () => {
  const row = (tab: Page) => tab.locator('[aria-label^="Doctors reel"]');
  const centre = (tab: Page) => row(tab).locator('[data-card="0"]');
  const side = (tab: Page) => row(tab).locator('[data-card="1"]');
  const place = (tab: Page) => centre(tab).evaluate((c) => (c as HTMLElement).style.transform);
  /** On the screen, and still: the section rises 36px as it scrolls in (.reveal-section). */
  const showRow = async (tab: Page) => {
    await show(tab, row(tab));
    const band = tab.locator("section.reveal-section", { has: row(tab) });
    await expect(band).toHaveClass(/is-visible/);
    await band.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
  };

  test("the centre doctor is full size with the credentials open, a side doctor smaller and shut", async ({ page: tab }) => {
    await tab.goto("/lp/knee-pain-v2/?doctors=stage&motion=off");
    await showRow(tab);
    const doctors = await tab.locator("section", { has: row(tab) }).locator("ul.sr-only > li").count();
    await expect(row(tab).locator("[data-card]")).toHaveCount(doctors * 2);
    await expect(centre(tab)).toHaveAttribute("data-focus", "");
    await expect(centre(tab)).toHaveAttribute("style", /scale\(1\)/);
    await expect(side(tab)).not.toHaveAttribute("data-focus");
    await expect(side(tab)).toHaveAttribute("style", /scale\(0\.88\)/);
    await expect(centre(tab).locator("[data-creds]")).toContainText("SMC/NMR registration no.");
    await expect.poll(() => centre(tab).locator("[data-creds]").evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(30);
    expect(await side(tab).locator("[data-creds]").evaluate((e) => e.getBoundingClientRect().height)).toBe(0);
    expect(await tab.locator("body").innerText()).not.toMatch(AD_FLAGGED);
    expect(await tab.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("motion=off does not slide", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=stage&motion=off");
    await showRow(tab);
    const first = await place(tab);
    await tab.waitForTimeout(2500);
    expect(await place(tab)).toBe(first);
  });

  // The row is only as tall as its tallest open card (DoctorsStage.tsx): a
  // longer credential than today's would spill onto the line under it.
  for (const width of [390, 1440]) {
    test(`the row fits its tallest card at ${width}px`, async ({ page: tab }) => {
      await tab.setViewportSize({ width, height: 900 });
      await tab.goto("/lp/knee-pain-v2/?doctors=stage");
      await tab.addStyleTag({ content: "[data-creds]{grid-template-rows:1fr!important;transition:none!important}" });
      const [tallest, stage] = await row(tab).evaluate((r) => {
        const cards = [...r.querySelectorAll<HTMLElement>("[data-card]")];
        return [Math.max(...cards.map((c) => c.offsetHeight)), cards[0].parentElement!.offsetHeight];
      });
      expect(tallest).toBeLessThanOrEqual(stage);
    });
  }

  // The client asked for the Pause button to go (28 Oct 2026).
  test("slides by itself, with no Pause button", async ({ page: tab }) => {
    test.setTimeout(30_000);
    await tab.goto("/lp/knee-pain-v2/?doctors=stage&motion=auto");
    await showRow(tab);
    const first = await place(tab);
    await expect.poll(() => place(tab), { timeout: 5000 }).not.toBe(first);
    await expect(tab.locator("section", { has: row(tab) }).getByRole("button", { name: /Pause|Play/ })).toHaveCount(0);
  });
});

test("an old /lp/ page draws the current cards whatever its query says", async ({ page: tab }) => {
  await tab.goto("/lp/back-and-spine-pain/?doctors=carousel3d&conditions=chips&treatments=carousel3d&motion=auto");
  await expect(tab.locator("main")).toBeVisible();
  await expect(tab.getByRole("button", { name: "Compare designs" })).toHaveCount(0);
  await expect(carousel(tab)).toHaveCount(0);
  await expect(chips(tab)).toHaveCount(0);
});
