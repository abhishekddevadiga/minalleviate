// Central config for the three conversion lanes (Call · WhatsApp · Book).
// Playbook §3.1: the above-the-fold CTA and the sticky bar fire the same
// tracking events, so both read their targets from here.

import { conditionPages } from "@/restructure-lp/data/conditionPages";
import { LP_GOOGLE_RATING } from "@/restructure-lp/data/landing/record";

// The link targets live in data/contactLinks.ts, so a client component can
// import them without this file, which pulls in every condition page's copy.
export { WHATSAPP_NUMBER, whatsappHref, callHref } from "@/restructure-lp/data/contactLinks";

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

/**
 * The clinic-wide Google rating, shown next to primary CTAs (Playbook §2.1).
 *
 * "4.7/5 Google rating", with no stars and no review count: the landing
 * pages' wording (LP_GOOGLE_RATING), which the client gave on 13 Oct 2026.
 * The NMC advertising guidelines (clause 8.3(i)) allow only factual,
 * verifiable figures. The "4.8/5" and "1000+" this printed before overstated
 * both (see data/landing/record.ts).
 */
export const ratingBadge: {
  /** "4.7/5" — ready to print. */
  score: string;
  /** "4.7/5 Google rating" — the full label, ready to print. */
  label: string;
} = {
  score: `${LP_GOOGLE_RATING}/5`,
  label: `${LP_GOOGLE_RATING}/5 Google rating`,
};
