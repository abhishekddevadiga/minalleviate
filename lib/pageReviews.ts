// Server-only picks from the client's master review sheet, for the bands that
// show patient reviews on the home page, the sub-condition pages and the
// landing pages.
//
// WHY a module of its own: data/reviews/index.ts pulls in a ~650 KB JSON, so it
// may only be imported by server components. Every page picks its few reviews
// here, on the server, and passes plain { name, text } props down. Nothing in
// this file reaches a "use client" module.
import { CONDITION_SLUGS, generalReviews, reviewsFor, type MasterReview } from "@/data/reviews/index";
import { conditionPages, type VideoTestimonial } from "@/data/conditionPages";
import { generalPatientVideos } from "@/data/generalVideos";
import { adSafeVideos } from "@/restructure-lp/data/landing/adSafe";

export type PageReview = { name: string; text: string };

/** Cards in every band: one row of three on a desktop. */
export const REVIEWS_PER_BAND = 3;

/**
 * A card shows the whole quote, and the text is the patient's own so it is not
 * cut. A long review therefore makes one tall card beside two short ones, so
 * short reviews are taken first and a long one only fills a gap.
 */
const CARD_MAX_CHARS = 300;

/** How many candidates to ask the loader for before choosing the short ones. */
const CANDIDATES = 80;

function pick(list: MasterReview[]): PageReview[] {
  const named = list.filter((r) => r.name?.trim());
  const short = named.filter((r) => r.text.length <= CARD_MAX_CHARS);
  const long = named.filter((r) => r.text.length > CARD_MAX_CHARS);
  return [...short, ...long]
    .slice(0, REVIEWS_PER_BAND)
    .map((r) => ({ name: r.name!.trim(), text: r.text.trim() }));
}

/** Home page: the strongest reviews across all conditions. */
export function homeReviews(): PageReview[] {
  return pick(generalReviews({ minRating: 5, limit: CANDIDATES }));
}

/**
 * A sub-condition page: reviews filed under its hub condition, topped up with
 * the generic praise reviews (no condition named) when the hub has fewer than
 * three. `reviewsFor` keeps a review off a page whose body part it names.
 */
export function conditionReviews(hubSlug: string): PageReview[] {
  return pick(reviewsFor(hubSlug, { minRating: 5, limit: CANDIDATES, fill: CANDIDATES }));
}

/**
 * The two campaign pages whose ads are running. They keep the landing page the
 * ads were approved on, with no patient reviews: the client asked for the
 * testimonial band on the other landing pages only (meeting of 21 Nov 2026).
 * Matched on the slug with its -v2 / -treatment suffix removed, so the plain,
 * -v2 and -treatment routes of one page all skip together.
 */
export const LP_ADS_RUNNING = ["knee-pain", "shoulder-and-neck-pain"] as const;

/** The route slug without the design suffix: "back-pain-v2" -> "back-pain". */
const lpBase = (lpSlug: string) => lpSlug.replace(/-(v2|treatment)$/, "");

export const lpHasTestimonials = (lpSlug: string) =>
  !(LP_ADS_RUNNING as readonly string[]).includes(lpBase(lpSlug));

/** The campaign "back-pain" page is filed under the spine hub in the sheet. */
const LP_TO_CONDITION: Record<string, string> = { "back-pain": "back-and-spine-pain" };

/**
 * A landing page: only ad-safe reviews (5 stars, none naming PRP or a flagged
 * claim), from the page's own condition, then generic. The two generic pain
 * pages (pain, pain-clinic) get the strongest across conditions. Empty for a
 * page whose ads are running.
 */
export function lpReviews(lpSlug: string): PageReview[] {
  if (!lpHasTestimonials(lpSlug)) return [];
  const base = lpBase(lpSlug);
  const slug = LP_TO_CONDITION[base] ?? base;
  if ((CONDITION_SLUGS as readonly string[]).includes(slug)) {
    return pick(reviewsFor(slug, { adSafe: true, limit: CANDIDATES, fill: CANDIDATES }));
  }
  return pick(generalReviews({ adSafe: true, limit: CANDIDATES }));
}

/**
 * Patient video testimonials for a sub-condition page: the hub's own clips,
 * already in data/conditionPages.ts. Empty when the hub has none, and the
 * band is then left out.
 */
export function conditionPatientVideos(hubSlug: string): VideoTestimonial[] {
  return conditionPages[hubSlug]?.videoTestimonials ?? [];
}

/**
 * A landing page: the same patient clips, cut by `adSafeVideos` (YouTube only,
 * none whose title or thumbnail the ads would flag, three at most). The two
 * generic pain pages use the site-wide mix. Empty for a page whose ads are
 * running, so a page without a review band never shows clips either.
 */
export function lpPatientVideos(lpSlug: string): VideoTestimonial[] {
  if (!lpHasTestimonials(lpSlug)) return [];
  const base = lpBase(lpSlug);
  const hub = conditionPages[LP_TO_CONDITION[base] ?? base];
  return adSafeVideos(hub ? hub.videoTestimonials : generalPatientVideos);
}
