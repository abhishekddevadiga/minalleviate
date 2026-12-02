// Central config for the three conversion lanes (Call · WhatsApp · Book).
// Playbook §3.1: the above-the-fold CTA and the sticky bar fire the same
// tracking events, so both read their targets from here.

import { conditionPages } from "@/data/conditionPages";

// The link targets live in data/contactLinks.ts, so a client component can
// import them without this file, which pulls in every condition page's copy.
export { WHATSAPP_NUMBER, whatsappHref, callHref } from "@/data/contactLinks";

/**
 * Per-page lane config. `waMessage` carries page context into the chat so the
 * care team knows the condition before a word is exchanged (Playbook §4.1).
 * `bookHref` is the in-site booking target (a Calendly routing form replaces
 * this in the Week-2 booking-lane work).
 */
export type LaneConfig = {
  page: string;
  waMessage: string;
  bookHref: string;
};

// Single Book destination sitewide (Playbook §6.1): the /book routing flow.
export const homeLanes: LaneConfig = {
  page: "home",
  waMessage:
    "Hi Alleviate Pain Clinic, I'd like to know more about your non-surgical pain treatment.",
  bookHref: "/book/",
};

// Derived for every condition page; add an override only when a page needs a
// non-generic opener (e.g. knee leads with PRP).
const waOverrides: Record<string, string> = {
  "knee-pain": "Hi, I want to know more about PRP treatment for knee pain.",
};

export const conditionLanes: Record<string, LaneConfig> = Object.fromEntries(
  Object.values(conditionPages).map((p) => [
    p.slug,
    {
      page: p.slug,
      waMessage:
        waOverrides[p.slug] ??
        `Hi, I want to know more about non-surgical treatment for ${p.breadcrumb.toLowerCase()}.`,
      bookHref: `/book/?condition=${p.slug}`,
    },
  ]),
);

// Per-location lane config. WhatsApp opener names the branch so the care team
// knows which clinic the enquiry is for.
export function locationLanes(name: string): LaneConfig {
  return {
    page: `location-${name.toLowerCase()}`,
    waMessage: `Hi Alleviate Pain Clinic, I'd like to book a consultation at your ${name} branch.`,
    bookHref: "/book/",
  };
}

// Sub-condition pages (e.g. /knee-pain/knee-osteoarthritis). The opener names
// the specific condition rather than the hub, so the care team gets the detail.
export function innerConditionLanes(slug: string, title: string, parent: string): LaneConfig {
  return {
    page: `${parent}/${slug}`,
    waMessage: `Hi, I want to know more about non-surgical treatment for ${title.toLowerCase()}.`,
    bookHref: `/book/?condition=${parent}`,
  };
}

// Treatment pages — hubs, procedures and standalone therapies. The opener names
// the treatment so the care team knows what the enquiry is about.
export function treatmentLanes(slug: string, name: string): LaneConfig {
  return {
    page: `treatment-${slug}`,
    waMessage: `Hi Alleviate Pain Clinic, I'd like to know more about ${name}.`,
    bookHref: "/book/",
  };
}

// Migrated standalone pages — core marketing, symptom, education and staff
// profiles. The opener names the page so the care team has some context.
export function pageLanes(slug: string, name: string): LaneConfig {
  return {
    page: `page-${slug}`,
    waMessage: `Hi Alleviate Pain Clinic, I'd like to know more — I was reading about ${name}.`,
    bookHref: "/book/",
  };
}

// Doctor profile pages share a generic booking lane; the opener names the doctor.
export function doctorLanes(name: string): LaneConfig {
  return {
    page: "doctor",
    waMessage: `Hi Alleviate Pain Clinic, I'd like to book a consultation with ${name}.`,
    bookHref: "/book/",
  };
}

// Blog pages share one generic booking lane (brief §2: sticky "Live Pain Free"
// CTA + mid-scroll prompts all route to /book).
export const blogLanes: LaneConfig = {
  page: "blog",
  waMessage: "Hi Alleviate Pain Clinic, I read your blog and I'd like to book a consultation.",
  bookHref: "/book/",
};

// Lane config for the /book page itself (so its header/sticky bar stay wired).
export const bookLanes: LaneConfig = {
  page: "book",
  waMessage:
    "Hi Alleviate Pain Clinic, I'd like help booking a consultation.",
  bookHref: "/book/",
};

// WhatsApp deep-link used on the booking confirmation to collect reports early
// (Playbook §6.5 / §7.3).
export const sendReportsMessage =
  "Hi, I've booked a consultation with Alleviate. I'd like to send my scans / reports in advance.";

// Social-proof shown next to primary CTAs (Playbook §2.1).
export const ratingBadge = { score: "4.8/5", count: "1000+" };

/**
 * What a branch page should print where a Google rating goes.
 *
 * Every branch page used to hardcode the site-wide "4.8/5 · 1000+ Google
 * reviews" in four places, including inside a per-location AggregateRating.
 * This routes all four through one place so a branch shows its own score the
 * moment `rating` is filled in on data/locations.ts — and, until then, says
 * plainly that the figure is site-wide instead of implying it is the branch's.
 *
 * `isOwn` is the flag callers use to decide whether they may emit structured
 * data: only a branch's own verified rating belongs in AggregateRating.
 */
export type DisplayRating = {
  /** "4.8/5" — ready to print. */
  score: string;
  /** Numeric score, for the partial-fill stars. */
  scoreValue: number;
  /** "1000+" or "312" — ready to print. */
  count: string;
  /** The line under the stars in the rating card. Client-specified copy. */
  blurb: string;
  /** True only when these are this branch's own figures. */
  isOwn: boolean;
};

/**
 * The line under the stars in the rating card — client-specified brand copy,
 * replacing the previous factual "Rated by 1000+ patients across our 5
 * Bangalore clinics."
 *
 * Note this no longer says whose score the number is. The visible figure is
 * still site-wide on every branch until `rating` is filled in per branch on
 * data/locations.ts, so the card now shows a site-wide 4.8/5 without saying so.
 * The structured data is unaffected: AggregateRating is still emitted only from
 * a branch's own verified rating, never from the site-wide average.
 */
const TAGLINE = "Most Trusted Pain Clinic of Bangalore";

export function branchRating(l: LocationLike): DisplayRating {
  if (l.rating) {
    return {
      score: `${l.rating.score}/5`,
      scoreValue: l.rating.score,
      count: String(l.rating.count),
      blurb: TAGLINE,
      isOwn: true,
    };
  }
  return {
    score: ratingBadge.score,
    scoreValue: Number.parseFloat(ratingBadge.score),
    count: ratingBadge.count,
    blurb: TAGLINE,
    isOwn: false,
  };
}

/** Structural shape branchRating needs — avoids importing the Location type. */
type LocationLike = { name: string; rating?: { score: number; count: number } };
