import { localLocations } from "@/data/local/locations";
// Written by scripts/sanity-pull.mjs at build time when Sanity is connected;
// an empty list means "not connected", and the local copy is used instead.
import cmsLocations from "@/data/cms/locations.json";

export type Location = {
  /** URL slug — the flat root subfolder, e.g. "/whitefield/". Lock with SEO
   * before publishing (brief §3: "one wrong link is dangerous"). */
  slug: string;
  name: string;
  area: string;
  /** Full postal address for local-SEO / NAP consistency — the one-line form
   * the footer and /our-clinics render. Composed from `street` + pincode. */
  address: string;
  /** Street line only, no city/state/pin — those are rendered around it in the
   * NAP block and the PostalAddress JSON-LD. Lifted from data/clinics.ts, which
   * carries the addresses scraped from the live site. */
  street: string;
  postalCode: string;
  /** The branch's own line, not the site-wide marketing number in data/site.ts. */
  phone: string;
  phoneHref: string;
  /** Opening times. Days are site-wide — see DAYS below; no per-branch day data
   * exists anywhere in the repo. */
  hours: string;
  /** One-line meta description + a short unique intro paragraph per branch, so
   * the location pages don't read as duplicate content. */
  metaDesc: string;
  intro: string;
  /**
   * The clinic's Google Business listing (a Google search deep-link with a
   * `stick` entity token — public and stable, no session params). Lands on the
   * knowledge panel where the rating + reviews live.
   */
  googleUrl: string;
  /**
   * Google Place ID for the clinic's Business Profile. Fill these in to unlock
   * one-tap "leave a review" deep-links (Playbook §10). Optional.
   */
  placeId?: string;
  /**
   * This branch's OWN Google rating. Optional. Set on every branch on
   * 2026-10-14, read off each Google Maps listing (the score and the count
   * of ratings beside it). Read them again when `checkedOn` gets old.
   *
   * Until it is set the pages fall back to the site-wide badge with site-wide
   * wording ("across our 5 Bangalore clinics"), which is true. What they must
   * never do is print the site-wide 4.8/5 as if it were this branch's score —
   * that is what the JSON-LD used to emit, and a per-location AggregateRating
   * that is not the location's own rating is both a misrepresentation to
   * patients and a Google structured-data violation.
   *
   * There is no Places API key in this project, so these cannot be fetched.
   * They have to be read off each branch's Google Business Profile by hand, or
   * a GOOGLE_PLACES_API_KEY added and a fetch script written.
   */
  rating?: BranchRating;
};

/** A branch's own Google rating, read off its Business Profile. */
export type BranchRating = {
  /** e.g. 4.9 — the score as Google shows it. */
  score: number;
  /** Number of ratings behind that score. */
  count: number;
  /** ISO date the figures were read, so staleness is visible. */
  checkedOn: string;
};

/** Opening days. Site-wide: no branch publishes its own day range anywhere. */
export const DAYS = "Monday - Saturday";

export const locations: Location[] = cmsLocations.length ? (cmsLocations as unknown as Location[]) : localLocations;

/** Look up a location by slug. */
export function locationBySlug(slug: string): Location | undefined {
  return locations.find((l) => l.slug === slug);
}

/** The other four branches — for the "our other clinics" strip. */
export function otherLocations(slug: string): Location[] {
  return locations.filter((l) => l.slug !== slug);
}

/** Look up a clinic's Google listing by name (falls back to the first). */
export function googleUrlFor(name: string): string {
  return (locations.find((l) => l.name === name) ?? locations[0]).googleUrl;
}

/** Google Maps directions link (search-based until Place IDs are added). */
export function mapsHref(l: Location): string {
  const q = encodeURIComponent(`Alleviate Pain Clinic ${l.name}, ${l.area}, Bangalore`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** Link to the clinic's Google listing (rating + reviews live here). */
export function reviewHref(l: Location): string {
  return l.googleUrl;
}
