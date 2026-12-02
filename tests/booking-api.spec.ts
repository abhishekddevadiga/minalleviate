import { readFileSync } from "node:fs";
import Database from "better-sqlite3";
import { test, expect } from "@playwright/test";
import { LEAD_DB, LEAD_FILE } from "../playwright.config";

// Each request uses a distinct X-Forwarded-For so the per-IP limiter doesn't
// bleed between assertions.
const post = (request: import("@playwright/test").APIRequestContext, ip: string, data: unknown) =>
  request.post("/api/book", {
    headers: { "x-forwarded-for": ip, "content-type": "application/json" },
    data,
  });

test.describe("/api/book endpoint", () => {
  test("accepts a valid booking and returns a reference id", async ({ request }) => {
    const res = await request.post("/api/book", {
      // The page of the form, as a browser sends it.
      headers: { "x-forwarded-for": "10.1.0.1", "content-type": "application/json", referer: "https://alleviatepainclinic.com/lp/knee-pain-v2/?gclid=abc" },
      data: {
        name: "Real Patient",
        phone: "+91 96200 44761",
        condition: "Knee",
        attribution: { gclid: "abc", ad_campaign_name: "Knee Search", landing_page: "/blog/knee/?utm_source=x" },
      },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.id).toMatch(/^APC-/);
    // Saved to the local file before the CRM hand-off, as the payload Pabbly gets.
    const line = readFileSync(LEAD_FILE, "utf8").trim().split("\n").map((l) => JSON.parse(l)).find((l) => l.id === body.id);
    expect(line).toMatchObject({ name: "Real Patient", condition: "Knee" });
    // Zoho's fields: Page Url is the page of the form, not the first page.
    expect(line).toMatchObject({
      landing_page: "https://alleviatepainclinic.com/lp/knee-pain-v2/",
      first_page: "/blog/knee/?utm_source=x",
      lead_source: "Google",
      ad_campaign_name: "Knee Search",
      ad_group_name: "",
      ad_grp_id: "",
      ad_name: "",
      ad_id: "",
      keyword: "",
      keyword_id: "",
      click_type: "",
      device_type: "",
      ad_network: "",
    });
    expect(line.attribution.landing_page).toBe("https://alleviatepainclinic.com/lp/knee-pain-v2/");
    // And a row in the lead database, with the CRM result: the test server
    // has no webhook, so the hand-off fails and the row says so.
    const db = new Database(LEAD_DB, { readonly: true });
    const row = db.prepare("SELECT name, phone, condition, crm_ok, crm_error FROM leads WHERE id = ?").get(body.id);
    db.close();
    expect(row).toEqual({ name: "Real Patient", phone: "9620044761", condition: "Knee", crm_ok: 0, crm_error: "webhook not configured" });
  });

  test("rejects a missing phone with 400", async ({ request }) => {
    const res = await post(request, "10.1.0.2", { name: "No Phone" });
    expect(res.status()).toBe(400);
  });

  test("silently accepts a honeypot hit (id: ok)", async ({ request }) => {
    const res = await post(request, "10.1.0.3", { name: "Bot", phone: "9620044761", company: "spam" });
    expect(res.status()).toBe(200);
    expect((await res.json()).id).toBe("ok");
  });

  test("rejects an oversized body with 413", async ({ request }) => {
    const res = await post(request, "10.1.0.4", { name: "A", phone: "9620044761", notes: "x".repeat(9000) });
    expect(res.status()).toBe(413);
  });

  test("rate-limits after 5 requests from one IP (429)", async ({ request }) => {
    const ip = "10.9.9.9";
    for (let i = 0; i < 5; i++) {
      const ok = await post(request, ip, { name: "A", phone: "9620044761" });
      expect(ok.status()).toBe(200);
    }
    const limited = await post(request, ip, { name: "A", phone: "9620044761" });
    expect(limited.status()).toBe(429);
  });

  test("maps Google ValueTrack aliases and privacy click IDs in booking payload", async ({ request }) => {
    const res = await request.post("/api/book", {
      headers: { "x-forwarded-for": "10.1.0.5", "content-type": "application/json" },
      data: {
        name: "Aliased Lead",
        phone: "+91 96200 44761",
        attribution: {
          gad_source: "1",
          gad_campaignid: "998877",
          campaign: "Sciatica Search",
          adgroup: "Sciatica Treatment",
          adgroupid: "12345",
          creative: "67890",
          targetid: "kwd-111",
          clicktype: "headline",
          device: "m",
          network: "g",
          utm_content: "Ad Version B",
        },
      },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);

    const line = readFileSync(LEAD_FILE, "utf8")
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l))
      .find((l) => l.id === body.id);

    expect(line).toMatchObject({
      lead_source: "Google",
      ad_campaign_name: "Sciatica Search",
      ad_group_name: "Sciatica Treatment",
      ad_grp_id: "12345",
      ad_name: "Ad Version B",
      ad_id: "67890",
      keyword: "",
      keyword_id: "kwd-111",
      click_type: "headline",
      device_type: "m",
      ad_network: "g",
    });
  });
});
