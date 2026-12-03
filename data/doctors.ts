// Doctor roster. `img` is each doctor's own photo (public/images/doc-*.webp, or
// public/images/clinic/dr-*.webp for the four shot at Sadashivanagar in Oct 2026);
// undefined → neutral placeholder.
//
// slugs match the live WordPress URLs (/dr-swagatesh-bastia/ etc.) so the profile
// pages inherit existing search equity on cutover. `bio` narratives are the real
// bios from each doctor's live profile page (paragraphs separated by "\n\n").

import { localDoctors } from "@/data/local/doctors";
// Written by scripts/sanity-pull.mjs at build time when Sanity is connected;
// an empty list means "not connected", and the local copy is used instead.
import cmsDoctors from "@/data/cms/doctors.json";

export type Doctor = {
  slug: string;
  name: string;
  quals: string;
  img?: string;
  /** Role line shown under the name. */
  title: string;
  /** Focus areas — rendered as pills. */
  expertise: string[];
  /** Full bio narrative — paragraphs separated by "\n\n". */
  bio: string;
  /** Meta description for the profile page. */
  metaDesc: string;
  // ── Structured landing-page sections (brief §4). All optional — a section
  //    hides when its field is absent.
  /** Degrees, fellowships, training. */
  education?: string[];
  /** Roles, focus, years — career narrative as bullets. */
  experience?: string[];
  /** Awards, certifications, memberships. */
  awards?: string[];
  /** Headline case volumes — SELECT doctors only (e.g. { value: "7,000+", label: "knee procedures" }). */
  caseVolume?: { value: string; label: string }[];
  /** Doctor-specific patient quotes (distinct from the site-wide reviews strip). */
  testimonials?: { quote: string; name: string }[];
};

export const doctors: Doctor[] = cmsDoctors.length ? (cmsDoctors as unknown as Doctor[]) : localDoctors;

/** Look up a doctor by slug. */
export function doctorBySlug(slug: string): Doctor | undefined {
  return doctors.find((d) => d.slug === slug);
}

// Condition pages show the first 7 doctors (the core pain/ortho specialists).
export const conditionDoctors: Doctor[] = doctors.slice(0, 7);

/**
 * Match a free-text author name (e.g. a blog post's `author.name`) to a doctor.
 *
 * Blog authors were migrated as plain strings, so the spelling drifts from the
 * roster — punctuation in "Dr." and casing vary. Comparing on letters alone
 * keeps those in sync; non-doctor bylines ("Alleviate Pain Clinic") simply
 * return undefined and stay unlinked.
 */
const nameKey = (name: string) =>
  name.replace(/^dr\.?\s*/i, "").toLowerCase().replace(/[^a-z]/g, "");

export function doctorByName(name?: string): Doctor | undefined {
  if (!name) return undefined;
  const key = nameKey(name);
  return key ? doctors.find((d) => nameKey(d.name) === key) : undefined;
}
