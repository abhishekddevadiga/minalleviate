// Server-only picks for the patient band on the home page
// (components/home/Testimonials.tsx).
//
// WHY a module of its own: data/reviews/index.ts pulls in a ~650 KB JSON, so
// it may only be imported by server components. The page picks its few
// reviews here and passes plain props down. Nothing in this file reaches a
// "use client" module. It is main's lib/pageReviews.ts homeReviews() rule,
// with the date and the clinic kept so a card can say when and where.
import { generalReviews } from "@/data/reviews/index";
import { locations } from "@/data/locations";

export type HomeReview = {
  id: number;
  name: string;
  /** The review as the patient wrote it. Never edited or cut. */
  text: string;
  /** Stars the patient gave. Always 5: the band asks for 5 only. */
  rating: number;
  /** "August 2025". Null when the sheet has no date. */
  month: string | null;
  /** The clinic's name as the site writes it, and its Google listing. */
  clinic: string | null;
  googleUrl: string | null;
};

/** One wide review beside the clips, then a row of three. */
export const HOME_REVIEWS = 4;

/**
 * A card shows the whole review, as written. A long one makes one tall card
 * beside short ones, so short reviews are taken first (main's rule).
 */
const CARD_MAX_CHARS = 300;

/** Candidates asked of the loader before the short ones are chosen. */
const CANDIDATES = 80;

/** The sheet's branch names that the site writes another way. */
const SHEET_BRANCH: Record<string, string> = { "Sadashiva Nagar": "Sadashivanagar" };

function monthOf(iso: string | null): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * The home band: 5-star reviews only (main's "require 5-star reviews"), the
 * strongest across conditions, short ones first. The loader already keeps
 * only rows the client marked "Yes" for the website and drops staff.
 */
export function homeReviews(count = HOME_REVIEWS): HomeReview[] {
  const named = generalReviews({ minRating: 5, limit: CANDIDATES }).filter((r) => r.rating === 5 && r.name?.trim());
  const short = named.filter((r) => r.text.trim().length <= CARD_MAX_CHARS);
  const long = named.filter((r) => r.text.trim().length > CARD_MAX_CHARS);
  // One clinic per card first, in strength order, so the band reads as all
  // five clinics and not three cards from one. Then the rest, in order.
  const ordered = [...short, ...long];
  const seen = new Set<string | null>();
  const spread = ordered.filter((r) => !seen.has(r.branch) && seen.add(r.branch));
  const picked = [...spread, ...ordered.filter((r) => !spread.includes(r))].slice(0, count);
  return picked.map((r) => {
    const clinicName = r.branch ? (SHEET_BRANCH[r.branch] ?? r.branch) : null;
    const loc = locations.find((l) => l.name === clinicName);
    return {
      id: r.id,
      name: r.name!.trim(),
      text: r.text.trim(),
      rating: r.rating,
      month: monthOf(r.date),
      clinic: loc ? loc.name : null,
      googleUrl: loc ? loc.googleUrl : null,
    };
  });
}
