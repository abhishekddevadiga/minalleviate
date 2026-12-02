import { test, expect, type Browser, type Page } from "@playwright/test";
import { comparisonRows } from "../restructure-lp/data/conversionContent";

// The band variants of the -v2 pages (LP-VARIANTS-PLAN.md, "bands" and round 2),
// and the clinic map's hover fix, which is on every page.

const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** A context with every request off localhost stopped (fonts, analytics). */
async function open(browser: Browser, url: string, phone = true) {
  const context = await browser.newContext(phone ? PHONE : { viewport: { width: 1440, height: 900 } });
  await context.route(
    (u) => u.hostname !== "localhost",
    (route) => route.abort(),
  );
  const tab = await context.newPage();
  await tab.goto(url);
  return tab;
}

const section = (tab: Page, heading: string | RegExp) =>
  tab.locator("section").filter({ has: tab.getByRole("heading", { name: heading }) }).first();

test.describe("landing pages, new design (-v2): the band variants", () => {
  test("consult, both variants: a phone shows one carousel of whole photos, which moves and loops", async ({ browser }) => {
    test.setTimeout(60_000);
    for (const query of ["", "?consult=fixed"]) {
      const tab = await open(browser, `/lp/knee-pain-v2/${query}`);
      const band = tab.locator("#callback");
      const car = band.locator('[aria-roledescription="slideshow"]');
      await expect(car).toBeVisible();
      // The list and the slideshow are gone on a phone; the carousel holds both.
      await expect(band.getByText("The consultation includes:")).toHaveCount(2);
      await expect(band.locator("ul")).toBeHidden();
      // Each photo whole: a square frame.
      const frame = (await car.locator('[aria-roledescription="slide"] > span').first().boundingBox())!;
      expect(Math.abs(frame.width - frame.height)).toBeLessThan(2);
      await expect(band.getByRole("button", { name: "Request Callback" })).toBeVisible();
      await expect(band.getByLabel("Full Name")).toBeVisible();

      const current = () => car.locator('button[aria-current="true"]').getAttribute("aria-label");
      await car.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await expect.poll(current, { timeout: 7000 }).toBe("Show Ultrasound scanning");
      // From the last slide it comes round to the first. The tap holds it 6 s, then 4.5 s.
      await car.getByRole("button", { name: /^Show Diagnosis/ }).click();
      await tab.mouse.move(0, 0);
      await expect(current).resolves.toBe("Show Diagnosis and treatment recommendations");
      await expect.poll(current, { timeout: 14_000 }).toBe("Show Clinical consultation");
      await tab.context().close();
    }
  });

  test("consult carousel: stays still with motion=off and under reduced motion", async ({ browser }) => {
    test.setTimeout(30_000);
    for (const [query, reduce] of [["?motion=off", false], ["", true]] as const) {
      const context = await browser.newContext({ ...PHONE, reducedMotion: reduce ? "reduce" : "no-preference" });
      await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
      const tab = await context.newPage();
      await tab.goto(`/lp/shoulder-pain-v2/${query}`);
      const car = tab.locator('#callback [aria-roledescription="slideshow"]');
      await car.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await tab.waitForTimeout(5500);
      await expect(car.locator('button[aria-current="true"]')).toHaveAttribute("aria-label", "Show Clinical consultation");
      await context.close();
    }
  });

  // The user's phone: "Anaesthesia" ran into the Alleviate column. Three
  // columns came back on 28 Oct 2026, so each word must stay whole in its
  // cell from 360px. At 320px a long word may take a hyphen, never overflow.
  for (const width of [320, 360, 390, 430]) {
    test(`the comparison table keeps every text in its own column at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ ...PHONE, viewport: { width, height: 844 } });
      await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
      const tab = await context.newPage();
      await tab.goto("/lp/knee-pain-v2/");
      const band = section(tab, "Non-surgical care vs. surgery");
      await band.scrollIntoViewIfNeeded();
      await expect(band.locator("dt")).toHaveCount(comparisonRows.length);
      const bad = await band.evaluate((sec) => {
        const out: string[] = [];
        for (const row of sec.querySelectorAll("dl > div")) {
          const cells = [...row.children] as HTMLElement[];
          const boxes = cells.map((c) => c.getBoundingClientRect());
          cells.forEach((c, i) => {
            const range = document.createRange();
            range.selectNodeContents(c);
            for (const t of range.getClientRects())
              if (t.width && (t.left < boxes[i].left - 1 || t.right > boxes[i].right + 1)) out.push(`leaves its cell: ${c.textContent}`);
            boxes.forEach((o, j) => {
              const b = boxes[i];
              if (j > i && Math.min(b.right, o.right) - Math.max(b.left, o.left) > 1 && Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top) > 1)
                out.push(`overlaps: ${c.textContent} / ${cells[j].textContent}`);
            });
          });
          if (innerWidth < 360) continue;
          const text = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
          while (text.nextNode()) {
            const n = text.currentNode as Text;
            if (n.parentElement!.closest(".sr-only")) continue;
            for (const m of n.data.matchAll(/[^\s-]+/g)) {
              const word = document.createRange();
              word.setStart(n, m.index!);
              word.setEnd(n, m.index! + m[0].length);
              if (new Set([...word.getClientRects()].map((q) => Math.round(q.top))).size > 1) out.push(`split: ${m[0]}`);
            }
          }
        }
        return out;
      });
      expect(bad).toEqual([]);
      await context.close();
    });
  }

  test("diagnosis=pinned holds the band under the header while the scroll walks the steps, then lets go", async ({ browser }) => {
    test.setTimeout(40_000);
    const tab = await open(browser, "/lp/knee-pain-v2/?diagnosis=pinned");
    // The callback pop-up at this band opens once a tab; this tab has had it.
    await tab.evaluate(() => sessionStorage.setItem("v2-awards-popup-seen", "1"));
    await tab.reload();
    const stage = tab.locator("#first-visit .sticky");
    await expect(stage).toBeVisible();
    const head = async () => (await tab.locator("header").locator("..").boundingBox())!;
    const current = () => tab.locator('#first-visit button[aria-current="step"]').getAttribute("aria-label");
    await tab.evaluate(() => {
      const s = document.querySelector<HTMLElement>("#first-visit .sticky")!;
      window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 200, behavior: "instant" });
    });
    // A real wheel, in steps of 200px, until the band has let go.
    const seen = new Set<string>();
    let pinned = 0;
    for (let i = 0; i < 20; i++) {
      await tab.mouse.wheel(0, 200);
      await tab.waitForTimeout(250);
      const h = await head();
      const s = (await stage.boundingBox())!;
      if (Math.abs(s.y - (h.y + h.height)) < 2) pinned++;
      // The stage never reaches under the phone's CTA bar.
      if (Math.abs(s.y - (h.y + h.height)) < 2) expect(s.y + s.height).toBeLessThanOrEqual(844 - 60);
      seen.add((await current()) ?? "");
      if (s.y + s.height < 0) break;
    }
    expect([...seen]).toEqual(["Step 01: Clinical History", "Step 02: Physical Examination", "Step 03: Neurological Assessment", "Step 04: Special Tests", "Step 05: Imaging Studies"]);
    expect(pinned).toBeGreaterThan(5);
    // The page carried on past it.
    await expect(section(tab, "Non-surgical care vs. surgery")).toBeInViewport();
    await tab.context().close();
  });

  test("diagnosis=pinned is a still list under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ ...PHONE, reducedMotion: "reduce" });
    await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
    const tab = await context.newPage();
    await tab.goto("/lp/knee-pain-v2/?diagnosis=pinned");
    const band = tab.locator("#first-visit");
    await expect(band.locator("ol > li")).toHaveCount(5);
    await expect(band.locator(".sticky")).toHaveCount(0);
    await context.close();
  });

  // The step card: no empty icon column, and the number as strong as the title.
  for (const query of ["", "?diagnosis=pinned"]) {
    test(`a diagnosis step card puts the icon, number and title in one row (${query || "current"})`, async ({ browser }) => {
      for (const phone of [true, false]) {
        const tab = await open(browser, `/lp/shoulder-pain-v2/${query}`, phone);
        // The variant swaps in after mount, as the query is read then.
        if (query) await expect(tab.locator("#first-visit .sticky")).toBeVisible();
        const card = tab.locator("#first-visit li").first().locator("button");
        await card.scrollIntoViewIfNeeded();
        // The section rises 36px over 0.7s once it scrolls into view
        // (.reveal-section in app/globals.css). The boxes are read one after
        // another, so they must wait for the rise to end or each sees a
        // different offset (7px and 11px on a slow CI runner).
        await expect(tab.locator("#first-visit")).toHaveClass(/is-visible/);
        await tab.locator("#first-visit").evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
        const [icon, num, title] = await card.locator(":scope > span:first-child > span").all();
        const mid = async (l: typeof icon) => {
          const b = (await l.boundingBox())!;
          return b.y + b.height / 2;
        };
        expect(Math.abs((await mid(icon)) - (await mid(num)))).toBeLessThan(3);
        expect(Math.abs((await mid(num)) - (await mid(title)))).toBeLessThan(6);
        const size = (l: typeof icon) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        expect(await size(num)).toBeGreaterThanOrEqual(await size(title));
        // The text runs under the icon, at the card's full width.
        const text = (await card.getByText(/^We start with/).boundingBox())!;
        expect(text.x).toBeLessThanOrEqual((await icon.boundingBox())!.x + 1);
        await tab.context().close();
      }
    });
  }

  test("clinics=swipe puts the clinics in one row, and a tap zooms the map", async ({ browser }) => {
    const tab = await open(browser, "/lp/knee-pain-v2/?clinics=swipe");
    const band = tab.locator("#our-clinics");
    const cards = band.getByRole("listitem");
    await expect(cards).toHaveCount(5);
    await band.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await cards.nth(1).boundingBox())!.y - (await cards.nth(0).boundingBox())!.y).toBe(0);
    // The row's sr-only star text once escaped its clip and widened the page to 1248px.
    expect(await tab.evaluate(() => Math.max(innerWidth, document.documentElement.scrollWidth))).toBe(390);
    // The row starts right under the map.
    const map = band.getByRole("img", { name: /^Map of Bengaluru/ });
    const gap = (await cards.first().boundingBox())!.y - ((await map.boundingBox())!.y + (await map.boundingBox())!.height);
    expect(gap).toBeLessThan(40);

    // The page scrolled until the map is half off the top, then a tap on a card.
    // Instant: the page's own `scroll-behavior: smooth` made this a 0.5s glide
    // that a slow runner had not started when the tap came. The tap then found
    // the map fully in view, scrolled nothing, and the glide left it half off.
    await tab.evaluate(() => {
      const m = document.querySelector<HTMLElement>('#our-clinics [role="img"]')!;
      window.scrollBy({ top: m.getBoundingClientRect().top + m.offsetHeight / 2, behavior: "instant" });
    });
    const card = cards.first().getByRole("button");
    const box = (await card.boundingBox())!;
    await tab.touchscreen.tap(box.x + 20, box.y + box.height / 2);
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await map.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    await tab.context().close();
  });

  test(`compare=short shows 3 rows, and "Compare all ${comparisonRows.length}" opens the rest`, async ({ browser }) => {
    const tab = await open(browser, "/lp/shoulder-pain-v2/?compare=short");
    const band = section(tab, "Non-surgical care vs. surgery");
    const more = band.getByRole("button", { name: `Compare all ${comparisonRows.length}` });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await expect(band.locator("dt")).toHaveCount(3);
    // All three whole as soon as they are on the screen: a staggered reveal
    // left the third row faint under the button (live QA, 27 Oct 2026).
    await band.scrollIntoViewIfNeeded();
    expect(await band.locator("dl > div").evaluateAll((rows) => rows.map((r) => getComputedStyle(r).opacity))).toEqual(["1", "1", "1"]);
    await more.click();
    await expect(band.locator("dt")).toHaveCount(comparisonRows.length);
    await expect(band.getByRole("button", { name: "Show fewer" })).toHaveAttribute("aria-expanded", "true");
    await tab.context().close();
  });

  test("warnings=grid puts two warnings a row on a phone, every text whole", async ({ browser }) => {
    const tab = await open(browser, "/lp/knee-pain-v2/?warnings=grid");
    const band = section(tab, /When to See a Doctor/);
    const tiles = band.locator("[data-stagger] > div");
    await expect(tiles).toHaveCount(4);
    await band.scrollIntoViewIfNeeded();
    // Polled: the tiles slide in one after another.
    await expect.poll(async () => (await tiles.nth(1).boundingBox())!.y - (await tiles.nth(0).boundingBox())!.y).toBe(0);
    await expect(band.getByText("Inability to bear weight or a feeling of instability.")).toBeVisible();
    await expect(band.getByRole("button", { name: "Book a Consultation →" })).toBeVisible();
    await tab.context().close();
  });

  test("a third -v2 page honours the band queries too (round 2)", async ({ browser }) => {
    const tab = await open(browser, "/lp/back-pain-v2/?compare=short");
    const band = section(tab, "Non-surgical care vs. surgery");
    await expect(band.getByRole("button", { name: /^Compare all/ })).toBeVisible();
    await expect(band.locator("dt")).toHaveCount(3);
    await tab.context().close();
  });
});

test.describe("landing pages, new design (-v2): the clinic map", () => {
  for (const query of ["", "?clinics=swipe"])
    for (const width of [360, 390, 430]) {
      test(`every pin name sits inside the map at ${width}px (${query || "current"})`, async ({ browser }) => {
        const context = await browser.newContext({ ...PHONE, viewport: { width, height: 844 } });
        await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
        const tab = await context.newPage();
        await tab.goto(`/lp/knee-pain-v2/${query}`);
        const map = tab.locator('#our-clinics [role="img"]');
        await map.scrollIntoViewIfNeeded();
        // "Whitefield" touched the right edge at 390px. 4px is the least margin.
        const out = await map.evaluate((m) => {
          const box = m.getBoundingClientRect();
          return [...m.querySelectorAll("span.rounded-full")]
            .filter((s) => s.textContent && !s.textContent.startsWith("Alleviate"))
            .map((s) => [s.textContent, s.getBoundingClientRect()] as const)
            .filter(([, r]) => r.left < box.left + 4 || r.right > box.right - 4 || r.top < box.top + 4 || r.bottom > box.bottom - 4)
            .map(([t]) => t);
        });
        expect(out).toEqual([]);
        await context.close();
      });
    }

  // The bug: the zoom grew the city away from under a pin and covered it, so
  // the pin left the cursor, the zoom ended, the pin came back, and it zoomed
  // again, six times in three seconds with the mouse held still.
  test("a mouse held still on a pin keeps its zoom, and leaving the map ends it", async ({ browser }) => {
    const tab = await open(browser, "/lp/knee-pain-v2/", false);
    const band = tab.locator("#our-clinics");
    await band.scrollIntoViewIfNeeded();
    const map = band.getByRole("img", { name: /^Map of Bengaluru/ });
    const pin = map.locator("div.cursor-pointer", { hasText: "Jayanagar" }).locator("svg");
    const row = band.getByRole("button", { name: /Jayanagar/ });
    const b = (await pin.boundingBox())!;
    await tab.mouse.move(b.x + b.width / 2, b.y + b.height / 3);
    await expect(row).toHaveAttribute("aria-pressed", "true");

    const seen: string[] = [];
    for (let t = 0; t < 30; t++) {
      seen.push((await row.getAttribute("aria-pressed")) ?? "");
      await tab.waitForTimeout(100);
    }
    expect(seen.every((v) => v === "true"), seen.join(",")).toBe(true);

    const m = (await map.boundingBox())!;
    await tab.mouse.move(m.x + m.width / 2, m.y - 40);
    await expect(row).toHaveAttribute("aria-pressed", "false");
    await tab.context().close();
  });
});
