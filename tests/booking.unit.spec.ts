import { test, expect } from "@playwright/test";
import { adFields, sanitizeBooking, leadSource } from "../lib/booking";
import { parsePhoneInput } from "../data/dialCodes";

// Pure unit tests — no server needed.
test.describe("sanitizeBooking (allow-list)", () => {
  test("strips arbitrary client fields and keeps only allow-listed ones", () => {
    const res = sanitizeBooking({
      name: "Ramesh Kumar",
      phone: "+91 96200 44761",
      condition: "Knee",
      location: "Whitefield",
      evil: "<script>alert(1)</script>",
      isAdmin: true,
      __proto__: { polluted: true },
    });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record).not.toHaveProperty("evil");
    expect(res.record).not.toHaveProperty("isAdmin");
    expect(res.record).not.toHaveProperty("polluted");
    expect(res.record.condition).toBe("Knee");
    expect(res.record.location).toBe("Whitefield");
  });

  test("allow-lists attribution keys and drops the rest", () => {
    const res = sanitizeBooking({
      name: "A",
      phone: "9620044761",
      attribution: {
        utm_source: "meta",
        gclid: "abc",
        campaign: "C1",
        adgroup: "AG1",
        adgroupid: "111",
        ad_group_id: "222",
        creative: "333",
        targetid: "444",
        matchtype: "e",
        network: "g",
        device: "m",
        clicktype: "sit",
        junk: "x",
        secret: "y",
      },
    });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.attribution).toEqual({
      utm_source: "meta",
      gclid: "abc",
      campaign: "C1",
      adgroup: "AG1",
      adgroupid: "111",
      ad_group_id: "222",
      creative: "333",
      targetid: "444",
      matchtype: "e",
      network: "g",
      device: "m",
      clicktype: "sit",
    });
  });

  test("caps overly long fields", () => {
    const res = sanitizeBooking({ name: "A", phone: "9620044761", notes: "x".repeat(2000) });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.notes.length).toBe(500);
  });

  test("names each fault on its own, in the words the form shows", () => {
    const err = (b: object) => { const r = sanitizeBooking(b); return r.status === "invalid" ? r.error : r.status; };
    expect(err({ phone: "9620044761" })).toBe("Enter your name.");
    expect(err({ name: "A" })).toBe("Enter your mobile number.");
    expect(err({ name: "A", phone: "3366998521" })).toBe("An Indian mobile number starts with 6, 7, 8 or 9.");
    expect(err({ name: "A", phone: "96200447" })).toMatch(/^Enter a 10-digit mobile number\. This one has 8 digits\.$/);
    expect(err({ name: "A", dialCode: "+65", phone: "912345" })).toMatch(/^Enter an 8-digit mobile number/);
  });

  test("lets any name through, marks, digits and other scripts too", () => {
    for (const name of ["Dr. A.K. Sharma (Retd.)", "O'Brien-Nair", "Rāma ✨", "Ramesh2", "777bet_vuOr", "Пётр", "www.ramesh.com"]) {
      expect(sanitizeBooking({ name, phone: "9620044761" }).status, name).toBe("ok");
    }
  });

  test("rejects missing name or a non-Indian-format phone", () => {
    expect(sanitizeBooking({ phone: "9620044761" }).status).toBe("invalid");
    expect(sanitizeBooking({ name: "A", phone: "123" }).status).toBe("invalid");
    // 11+ digit numbers (~20% of junk) and landlines fail the 10-digit rule.
    expect(sanitizeBooking({ name: "A", phone: "919620044761234" }).status).toBe("invalid");
    expect(sanitizeBooking({ name: "A", phone: "1234567890" }).status).toBe("invalid"); // starts with 1
  });

  test("normalizes +91 / leading-0 phones to the 10-digit national number", () => {
    for (const p of ["+91 96200 44761", "096200 44761", "9620044761"]) {
      const res = sanitizeBooking({ name: "Ramesh", phone: p });
      expect(res.status).toBe("ok");
      if (res.status !== "ok") continue;
      expect(res.record.phone).toBe("9620044761");
    }
  });

  test("silently drops bot content in the notes (Cyrillic, link/BBCode spam)", () => {
    const drops = [
      { name: "Ramesh", phone: "9620044761", notes: "Загрузка сейчас" },  // Cyrillic notes
      { name: "aviator csPt", phone: "9620044761", notes: "[url=x]y[/url]" }, // BBCode
      { name: "Ramesh", phone: "9620044761", notes: '<a href="http://x">go</a>' }, // HTML anchor
      { name: "Ramesh", phone: "9620044761", notes: "http://a.com http://b.com" }, // 2+ URLs
    ];
    for (const d of drops) expect(sanitizeBooking(d).status).toBe("drop");
  });

  test("lets a normal booking with one URL and a clean name through", () => {
    const res = sanitizeBooking({
      name: "Ramesh Kumar",
      phone: "9620044761",
      notes: "Saw your site at https://alleviatepainclinic.com, please call.",
    });
    expect(res.status).toBe("ok");
  });

  test("trips the honeypot when company is filled", () => {
    const res = sanitizeBooking({ name: "Bot", phone: "9620044761", company: "spammy" });
    expect(res.status).toBe("drop");
  });

  test("defaults source and coerces non-string input safely", () => {
    const res = sanitizeBooking({ name: "A", phone: "9620044761", notes: 12345, scans: null });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.source).toBe("book_flow");
    expect(res.record.notes).toBe("");
    expect(res.record.scans).toBe("");
  });
});

// --- dial code + strict 10-digit rule -------------------------------------
test.describe("sanitizeBooking (dial code)", () => {
  test("defaults to +91 when no dialCode is sent", () => {
    const res = sanitizeBooking({ name: "Ramesh", phone: "9620044761" });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.dialCode).toBe("+91");
  });

  test("keeps the Indian 6-9 prefix rule for +91", () => {
    expect(sanitizeBooking({ name: "A", dialCode: "+91", phone: "1234567890" }).status).toBe("invalid");
    expect(sanitizeBooking({ name: "A", dialCode: "+91", phone: "9620044761" }).status).toBe("ok");
  });

  test("accepts a valid national number for another dial code", () => {
    const res = sanitizeBooking({ name: "A", dialCode: "+971", phone: "501234567" });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.dialCode).toBe("+971");
    expect(res.record.phone).toBe("501234567");
  });

  test("enforces each country's own national length, not a flat 10", () => {
    // UAE mobiles are 9 digits, Singapore 8 - a flat 10-digit rule would have
    // rejected both of these real numbers.
    expect(sanitizeBooking({ name: "A", dialCode: "+971", phone: "501234567" }).status).toBe("ok");
    expect(sanitizeBooking({ name: "A", dialCode: "+65", phone: "81234567" }).status).toBe("ok");
    // ...and the wrong length for that country is still rejected.
    expect(sanitizeBooking({ name: "A", dialCode: "+971", phone: "5012345678" }).status).toBe("invalid");
    expect(sanitizeBooking({ name: "A", dialCode: "+65", phone: "12345" }).status).toBe("invalid");
  });

  test("strips a pasted dial code instead of truncating the number", () => {
    // The reported bug: "+91 98765 43210" became "9198765432".
    for (const p of ["+91 98765 43210", "91 98765 43210", "098765 43210", "98765 43210"]) {
      const res = sanitizeBooking({ name: "A", dialCode: "+91", phone: p });
      expect(res.status, p).toBe("ok");
      if (res.status !== "ok") continue;
      expect(res.record.phone, p).toBe("9876543210");
    }
    const uae = sanitizeBooking({ name: "A", dialCode: "+971", phone: "+971 50 123 4567" });
    expect(uae.status).toBe("ok");
    if (uae.status === "ok") expect(uae.record.phone).toBe("501234567");
  });

  test("keeps a real number that happens to start with its own dial code", () => {
    // 9198765432 is a valid Indian mobile; the 91 must NOT be stripped.
    const res = sanitizeBooking({ name: "A", dialCode: "+91", phone: "9198765432" });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.phone).toBe("9198765432");
  });

  test("falls back to +91 for a malformed dialCode rather than trusting it", () => {
    const res = sanitizeBooking({ name: "A", dialCode: "91; DROP", phone: "9620044761" });
    expect(res.status).toBe("ok");
    if (res.status !== "ok") return;
    expect(res.record.dialCode).toBe("+91");
  });
});

// --- dial-code detection on paste -----------------------------------------
test.describe("parsePhoneInput (country auto-switch)", () => {
  test("switches the country when the pasted number carries its own dial code", () => {
    expect(parsePhoneInput("+91 98765 43210", "+1")).toEqual({ code: "+91", national: "9876543210" });
    expect(parsePhoneInput("+971 50 123 4567", "+1")).toEqual({ code: "+971", national: "501234567" });
    expect(parsePhoneInput("+65 8123 4567", "+91")).toEqual({ code: "+65", national: "81234567" });
  });

  test("leaves the country alone for a plain national number", () => {
    expect(parsePhoneInput("6505551234", "+1")).toEqual({ code: "+1", national: "6505551234" });
    expect(parsePhoneInput("9876543210", "+91")).toEqual({ code: "+91", national: "9876543210" });
  });

  test("does not re-read a valid national number as another country's code", () => {
    // 9198765432 is a legitimate 10-digit US-length number; the leading 91
    // must not flip the selector to India.
    expect(parsePhoneInput("9198765432", "+1")).toEqual({ code: "+1", national: "9198765432" });
  });

  test("prefers the longest matching dial code", () => {
    // +971 must win over +97-prefixed alternatives.
    expect(parsePhoneInput("+971501234567", "+91").code).toBe("+971");
  });
});

// --- preferred date -------------------------------------------------------
// The form's `min` attribute only greys out past days in the picker; anyone
// with devtools or curl can still post one, so the rule is enforced here.
test.describe("sanitizeBooking (preferred date)", () => {
  const base = { name: "Ramesh Kumar", phone: "9876543210" };
  // 12:00 UTC on 2026-08-18 (a Tuesday) is 17:30 IST the same day.
  const now = new Date("2026-08-18T12:00:00Z");

  test("rejects a date in the past", () => {
    const res = sanitizeBooking({ ...base, date: "2026-08-17" }, now);
    expect(res.status).toBe("invalid");
    if (res.status !== "invalid") return;
    expect(res.error).toMatch(/today onwards/i);
  });

  test("accepts today and future dates", () => {
    expect(sanitizeBooking({ ...base, date: "2026-08-18" }, now).status).toBe("ok");
    expect(sanitizeBooking({ ...base, date: "2026-08-19" }, now).status).toBe("ok");
    expect(sanitizeBooking({ ...base, date: "2027-01-05" }, now).status).toBe("ok");
  });

  test("treats today as Bangalore's today, not the host's", () => {
    // 01:00 IST on the 18th is still 19:30 UTC on the 17th. Judging against
    // the server's UTC date would wrongly accept the 17th — already yesterday
    // for the patient and for the clinic.
    const earlyHours = new Date("2026-08-17T19:30:00Z");
    expect(sanitizeBooking({ ...base, date: "2026-08-17" }, earlyHours).status).toBe("invalid");
    expect(sanitizeBooking({ ...base, date: "2026-08-18" }, earlyHours).status).toBe("ok");
  });

  test("accepts a Sunday", () => {
    expect(sanitizeBooking({ ...base, date: "2026-08-23" }, now).status).toBe("ok");
  });

  test("keeps an omitted date valid - it is an optional field", () => {
    expect(sanitizeBooking(base, now).status).toBe("ok");
    expect(sanitizeBooking({ ...base, date: "" }, now).status).toBe("ok");
  });

  test("blanks an unparseable date instead of losing the lead", () => {
    for (const junk of ["next monday", "16/08/2026", "2026-02-31", "<script>"]) {
      const res = sanitizeBooking({ ...base, date: junk }, now);
      expect(res.status).toBe("ok");
      if (res.status !== "ok") return;
      expect(res.record.date).toBe("");
    }
  });
});

test.describe("leadSource", () => {
  test("maps attribution onto Zoho's Lead Source picklist", () => {
    expect(leadSource({ gclid: "abc" })).toBe("Google");
    expect(leadSource({ utm_source: "google" })).toBe("Google");
    expect(leadSource({ gbraid: "x", utm_source: "fb" })).toBe("Google");
    expect(leadSource({ gad_source: "1" })).toBe("Google");
    expect(leadSource({ gad_campaignid: "12345" })).toBe("Google");
    expect(leadSource({ utm_source: "ig" })).toBe("Instagram");
    expect(leadSource({ utm_source: "Instagram" })).toBe("Instagram");
    expect(leadSource({ utm_source: "fb" })).toBe("Facebook");
    expect(leadSource({ fbclid: "x" })).toBe("Facebook");
    expect(leadSource({ utm_source: "newsletter" })).toBe("Website");
    expect(leadSource({})).toBe("Website");
  });
});

test("caps attribution values at Zoho's 255-character field limit", () => {
  const res = sanitizeBooking({
    name: "A",
    phone: "9620044761",
    attribution: { landing_page: "/lp/knee-pain/?" + "x".repeat(400) },
  });
  expect(res.status).toBe("ok");
  if (res.status !== "ok") return;
  expect(res.record.attribution.landing_page.length).toBe(255);
});

test.describe("the fields Zoho gets", () => {
  test("ad fields: one value each, from Google or Meta, always present", () => {
    // Google: names from the custom parameters, the ad id for the ad name.
    expect(adFields({ gclid: "g", ad_campaign_name: "Knee Search", ad_group_name: "Knee PRP", ad_id: "6612", keyword: "knee pain doctor" }, "Google"))
      .toEqual({
        ad_campaign_name: "Knee Search",
        ad_group_name: "Knee PRP",
        ad_grp_id: "",
        ad_name: "6612",
        ad_id: "6612",
        keyword: "knee pain doctor",
        keyword_id: "",
        click_type: "",
        device_type: "",
        ad_network: "",
      });
    // Google with ValueTrack ids only: the ids stand in for the names.
    expect(adFields({ gclid: "g", campaign_id: "2100", ad_grp_id: "77" }, "Google"))
      .toEqual({
        ad_campaign_name: "2100",
        ad_group_name: "77",
        ad_grp_id: "77",
        ad_name: "",
        ad_id: "",
        keyword: "",
        keyword_id: "",
        click_type: "",
        device_type: "",
        ad_network: "",
      });
    // Meta: the names travel in the UTM fields, and Meta has no keyword.
    expect(adFields({ fbclid: "f", utm_campaign: "Back Leads", utm_term: "Women 35-55", utm_content: "Video 2" }, "Facebook"))
      .toEqual({
        ad_campaign_name: "Back Leads",
        ad_group_name: "Women 35-55",
        ad_grp_id: "",
        ad_name: "Video 2",
        ad_id: "",
        keyword: "",
        keyword_id: "",
        click_type: "",
        device_type: "",
        ad_network: "",
      });
    // No ad at all: every key still there, blank.
    expect(adFields({}, "Website")).toEqual({
      ad_campaign_name: "",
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
  });

  test("maps Google Ads ValueTrack aliases into canonical Zoho ad parameters", () => {
    const mapped = adFields(
      {
        campaign: "Shoulder Campaign",
        adgroup: "Rotator Cuff",
        adgroupid: "1001",
        creative: "5500",
        targetid: "kwd-8888",
        clicktype: "sitelink",
        device: "m",
        network: "g",
        utm_content: "Ad Copy 1",
      },
      "Google"
    );
    expect(mapped).toEqual({
      ad_campaign_name: "Shoulder Campaign",
      ad_group_name: "Rotator Cuff",
      ad_grp_id: "1001",
      ad_name: "Ad Copy 1",
      ad_id: "5500",
      keyword: "",
      keyword_id: "kwd-8888",
      click_type: "sitelink",
      device_type: "m",
      ad_network: "g",
    });

    // Also verify ad_group_id alias for ad_grp_id
    expect(adFields({ ad_group_id: "2002" }, "Google")).toMatchObject({
      ad_grp_id: "2002",
      ad_group_name: "2002",
    });
  });

  test("one spelling for Sadashivanagar", () => {
    for (const location of ["Sadashiva Nagar", "Sadashivanagar", "sadashiv nagar"]) {
      const res = sanitizeBooking({ name: "A", phone: "9620044761", location });
      expect(res.status === "ok" && res.record.location).toBe("Sadashivanagar");
    }
  });
});
