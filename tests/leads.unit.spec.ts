import { test, expect } from "@playwright/test";
import { xlsx, colName } from "../lib/xlsx";
import { parseFilters, queryString } from "../lib/leadQuery";
import { unzip } from "./unzip";

test.describe("xlsx writer", () => {
  test("names columns like Excel", () => {
    expect([0, 25, 26, 27, 51, 52, 701, 702].map(colName)).toEqual(["A", "Z", "AA", "AB", "AZ", "BA", "ZZ", "AAA"]);
  });

  test("writes a zip of the six parts, with text escaped and typed cells", () => {
    const file = xlsx("Leads", [{ label: "Name", width: 20 }, { label: "Count", width: 8 }, { label: "When", width: 18 }], [
      ["<b>Tom & \"Jerry\"</b>\u0001", 3, { serial: 46324.5, time: true }],
      ["=HYPERLINK(\"x\")", null, ""],
    ]);
    const parts = unzip(file);
    expect(Object.keys(parts).sort()).toEqual([
      "[Content_Types].xml", "_rels/.rels", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml",
    ]);
    const sheet = parts["xl/worksheets/sheet1.xml"];
    // Escaped, and the control character dropped: it is not legal XML.
    expect(sheet).toContain('<t xml:space="preserve">&lt;b&gt;Tom &amp; &quot;Jerry&quot;&lt;/b&gt;</t>');
    expect(sheet).toContain('<c r="B2"><v>3</v></c>');
    expect(sheet).toContain('<c r="C2" s="2"><v>46324.5</v></c>');
    // A formula-looking name stays an inline string, which Excel never runs.
    expect(sheet).toContain('<c r="A3" t="inlineStr"><is><t xml:space="preserve">=HYPERLINK(&quot;x&quot;)</t></is></c>');
    expect(sheet).toContain('<autoFilter ref="A1:C3"/>');
    expect(parts["xl/workbook.xml"]).toContain("'Leads'!$A$1:$C$3");
  });
});

test.describe("lead filters", () => {
  test("drop what they do not know and keep the query short", () => {
    const f = parseFilters(new URLSearchParams("q=ravi&from=2026-10-01&to=junk&crm=maybe&sort=drop+table&dir=asc&p=3&source=Google"));
    expect(f).toMatchObject({ q: "ravi", from: "2026-10-01", to: "", crm: "", sort: "received", dir: "asc", page: 3, source: "Google" });
    expect(queryString(f)).toBe("?source=Google&q=ravi&from=2026-10-01&dir=asc&p=3");
    expect(queryString(f, { page: 1, dir: "desc" })).toBe("?source=Google&q=ravi&from=2026-10-01");
  });
});

test.describe("lead CSV", () => {
  test("guards formula cells, quotes commas, and keeps the phone a plain number", async () => {
    const { leadsCsv } = await import("../lib/leadQuery");
    const row = {
      id: "APC-1", received_at: "2026-10-29T08:35:00.000Z", name: "=cmd|'/c calc'!A1", dial_code: "+91", phone: "9845012345",
      email: "", condition: "Knee, left", location: "", doctor: "", preferred_date: "2026-10-30", preferred_time: "", pain_duration: "",
      scans: "", notes: 'said "hi"', form: "lp_hero_form", lead_source: "Google", campaign: "", landing_page: "/lp/knee-pain/", page: "/lp/knee-pain-v2/",
      payload: JSON.stringify({ utm_source: "google", gclid: "abc" }), crm_ok: 1, crm_status: 200, crm_error: null,
    };
    const [head, line] = leadsCsv([row]).replace(/^﻿/, "").split("\r\n");
    expect(head.startsWith("Received (IST),Name,Phone,")).toBe(true);
    expect(line).toContain("2026-10-29 14:05,'=cmd|'/c calc'!A1,+919845012345,\"Knee, left\"");
    expect(line).toContain('"said ""hi"""');
    expect(line).toContain(",Sent,");
    expect(line).toContain(",google,");
  });
});
