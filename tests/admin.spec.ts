import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { ADMIN_PASSWORD } from "../playwright.config";
import { unzip } from "./unzip";

// The leads dashboard (app/admin). One lead with a name and a phone no other
// run uses (the test database outlives a run), then the page, the filters and
// both downloads against it. A name may not hold digits, so the run's time is
// spelled in letters.
const RUN = Date.now();
const NAME = `Dashboard ${String(RUN).replace(/\d/g, (d) => "abcdefghij"[Number(d)])}`;
const PHONE = `9${String(RUN).slice(-9)}`;
const SHOWN = `${PHONE.slice(0, 5)} ${PHONE.slice(5)}`;

async function signIn(page: Page) {
  await page.goto("/admin/leads/");
  await expect(page).toHaveURL(/\/admin\/login\/$/);
  await page.getByLabel("Password").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/leads\/$/);
}

test.describe("leads dashboard", () => {
  test.beforeAll(async ({ request }) => {
    const res = await request.post("/api/book/", {
      // The page the form sits on, as a browser sends it.
      headers: { "x-forwarded-for": "10.7.0.1", "content-type": "application/json", referer: "http://localhost/lp/shoulder-pain-v2/?gclid=x" },
      data: {
        name: NAME,
        phone: SHOWN,
        condition: "Shoulder",
        location: "Jayanagar",
        notes: "Pain since March",
        // A Google Ads click: auto-tagged, no UTMs, the campaign name in a ValueTrack key.
        attribution: { gclid: "x", ad_campaign_name: "shoulder-oct", landing_page: "/lp/shoulder-pain/?gclid=x" },
      },
    });
    expect(res.status()).toBe(200);
  });

  test("sends a visitor with no session to the sign-in page", async ({ request }) => {
    const res = await request.get("/admin/leads/", { maxRedirects: 0 });
    expect(res.status()).toBe(303);
    expect(res.headers()["location"]).toBe("/admin/login/");
    const csv = await request.get("/admin/leads/export/?format=csv", { maxRedirects: 0 });
    expect(csv.status()).toBe(303);
  });

  test("refuses a wrong password", async ({ page }) => {
    await page.goto("/admin/login/");
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toHaveText("Wrong password.");
  });

  test("shows the lead, filters it, and never lets a cache keep the page", async ({ page }) => {
    const res = page.waitForResponse((r) => r.url().endsWith("/admin/leads/") && r.status() === 200);
    await signIn(page);
    const headers = (await res).headers();
    expect(headers["cache-control"]).toBe("no-store");
    expect(headers["x-robots-tag"]).toContain("noindex");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/icon.png");

    const row = page.locator("tbody tr", { hasText: NAME });
    await expect(row).toHaveCount(1);
    await expect(row).toContainText(`+91 ${SHOWN}`);
    await expect(row).toContainText("Google");
    await expect(row).toContainText("shoulder-oct");
    await expect(row).toContainText("/lp/shoulder-pain-v2/");
    await expect(row).toContainText("/lp/shoulder-pain/");
    await expect(row.locator(".pill")).toHaveText("Failed"); // no webhook on the test server

    // Search finds it by the phone as staff would type it.
    await page.getByLabel("Search").fill(SHOWN);
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page.locator("tbody tr")).toHaveCount(1);

    // A dropdown that excludes it leaves the empty state.
    await page.goto(`/admin/leads/?q=${encodeURIComponent(NAME)}&source=Facebook`);
    await expect(page.getByText("No leads match these filters.")).toBeVisible();
  });

  test("downloads the leads as Excel and as CSV", async ({ page }) => {
    await signIn(page);
    await page.goto(`/admin/leads/?q=${encodeURIComponent(NAME)}`);

    const [xlsx] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download Excel" }).click()]);
    expect(xlsx.suggestedFilename()).toMatch(/^alleviate-leads-\d{4}-\d{2}-\d{2}\.xlsx$/);
    const sheet = unzip(readFileSync((await xlsx.path())!))["xl/worksheets/sheet1.xml"];
    expect(sheet).toContain(NAME);
    expect(sheet).toContain("shoulder-oct");

    const [csv] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download CSV" }).click()]);
    const lines = readFileSync((await csv.path())!, "utf8").trim().split("\r\n");
    expect(lines).toHaveLength(2); // the header and the one lead the search matched
    expect(lines[1]).toContain(`${NAME},+91${PHONE},Shoulder,Jayanagar,Google,shoulder-oct,,,,/lp/shoulder-pain-v2/,/lp/shoulder-pain/,Failed`);
  });

  test("signs out", async ({ page }) => {
    await signIn(page);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/login\/$/);
    await page.goto("/admin/leads/");
    await expect(page).toHaveURL(/\/admin\/login\/$/);
  });
});
