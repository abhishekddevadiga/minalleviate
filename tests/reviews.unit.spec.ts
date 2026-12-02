import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CONDITION_SLUGS, AD_UNSAFE_TERMS, conditionSlugOf, generalReviews, genericReviews, isGeneric, reviewsFor, textMismatch } from "../data/reviews/index";

// Pure unit tests — no server needed.
const master: { id: number; text: string; suitableForWebsite: string | null }[] = JSON.parse(
  readFileSync(path.join(__dirname, "../data/reviews/master.json"), "utf8"),
);
const textById = new Map(master.map((r) => [r.id, r.text]));

const OTHER_CONDITIONS = /knee|shoulder|back|spine|neck|hip|elbow|wrist|ankle|foot|heel|migraine|headache|disc|sciatica/i;

test.describe("reviewsFor", () => {
  for (const slug of CONDITION_SLUGS) {
    test(`${slug}: every review maps to the slug, text is verbatim`, () => {
      for (const r of reviewsFor(slug)) {
        expect(conditionSlugOf(r)).toBe(slug);
        expect(r.rating).toBeGreaterThanOrEqual(4);
        expect(r.text).toBe(textById.get(r.id));
      }
    });

    test(`${slug}: adSafe is 5 stars with no flagged term`, () => {
      for (const r of reviewsFor(slug, { adSafe: true })) {
        expect(r.rating).toBe(5);
        expect(r.suitableForWebsite).not.toBe("No");
        for (const re of AD_UNSAFE_TERMS) expect(r.text).not.toMatch(re);
      }
    });
  }

  test("never returns reviews marked No, even without adSafe", () => {
    const no = new Set(master.filter((r) => r.suitableForWebsite === "No").map((r) => r.id));
    for (const s of CONDITION_SLUGS) for (const r of reviewsFor(s, { minRating: 1, fill: 50 })) expect(no.has(r.id)).toBe(false);
    for (const r of generalReviews({ minRating: 1 })) expect(no.has(r.id)).toBe(false);
  });

  test("fill: specific first, then generic only, no other condition", () => {
    for (const slug of CONDITION_SLUGS) {
      const base = reviewsFor(slug, { adSafe: true });
      const filled = reviewsFor(slug, { adSafe: true, fill: 8 });
      expect(filled.length).toBeGreaterThanOrEqual(Math.min(base.length, 8));
      expect(filled.slice(0, base.length).map((r) => r.id)).toEqual(base.map((r) => r.id));
      for (const r of filled.slice(base.length)) {
        expect(isGeneric(r)).toBe(true);
        expect(conditionSlugOf(r)).toBeNull();
        expect(r.text).not.toMatch(OTHER_CONDITIONS);
        expect(r.rating).toBe(5);
        for (const re of AD_UNSAFE_TERMS) expect(r.text).not.toMatch(re);
      }
    }
    expect(genericReviews().length).toBeGreaterThan(8);
  });

  test("text guard drops a review that names only another slug's body part", () => {
    // Real case: filed under Back Pain, but the text is about the neck / cervical spine.
    const neck = master.find((r) => r.text.startsWith("My name is Rekha urs hailing from Mysore"));
    expect(neck).toBeDefined();
    expect(reviewsFor("back-and-spine-pain", { minRating: 1 }).some((r) => r.id === neck!.id)).toBe(false);
    // "leg" alone is a mismatch for shoulder, not for knee. An own keyword always wins.
    expect(textMismatch("shoulder-pain", "my leg pain went away")).toBe(true);
    expect(textMismatch("knee-pain", "my leg pain went away")).toBe(false);
    expect(textMismatch("shoulder-pain", "leg pain and then my mother had shoulder pain")).toBe(false);
    expect(textMismatch("shoulder-pain", "great doctors")).toBe(false);
  });

  test("limit is honoured and unknown slug is empty", () => {
    expect(reviewsFor("knee-pain", { limit: 3 })).toHaveLength(3);
    expect(reviewsFor("nope")).toEqual([]);
  });
});

test("generalReviews spreads across conditions", () => {
  const top = generalReviews({ limit: 10 });
  expect(top).toHaveLength(10);
  expect(new Set(top.map(conditionSlugOf)).size).toBeGreaterThanOrEqual(5);
});
