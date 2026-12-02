/**
 * What else belongs on a condition page: the treatments that address it and
 * the blog posts written about it. (Its reviews come from data/reviews.)
 *
 * Both already exist in the repo and neither was reachable from a condition
 * page. Derived rather than re-listed, so adding a blog post surfaces it
 * automatically.
 */

import { blogPosts, type BlogPost } from "@/restructure-lp/data/blog";
import { treatmentBySlug, type TreatmentPage } from "@/restructure-lp/data/treatments";

/**
 * Condition hub slug -> blog category slug. Nine of the ten match outright;
 * only the spine hub was renamed during the rebuild ("back-pain" is still the
 * category the 89 posts were filed under).
 */
const BLOG_CATEGORY: Record<string, string> = {
  "back-and-spine-pain": "back-pain",
};

/** Posts written about this condition, newest first. */
export function blogsForCondition(hubSlug: string, limit = 3): BlogPost[] {
  const category = BLOG_CATEGORY[hubSlug] ?? hubSlug;
  return blogPosts.filter((p) => p.categorySlug === category).slice(0, limit);
}

/**
 * `approach.treatments` on a hub is display copy — a label and a paragraph, no
 * slug — so each label has to be resolved to a treatment page.
 *
 * Three of the eight slugify straight onto their page (Prolotherapy,
 * Physiotherapy, Viscosupplementation). The rest are the clinic's names for a
 * whole family of procedures and need saying explicitly. Mapped rather than
 * fuzzy-matched: "Non-Surgical Image Guided Orthopaedics" is close to several
 * pages by string distance, and a wrong guess sends a patient to the wrong
 * treatment. "Lifestyle Changes" is deliberately absent — it has no page, and
 * the card is dropped rather than pointed somewhere approximate.
 */
const TREATMENT_SLUG: Record<string, string> = {
  "Nerve Blocks": "non-surgical-injections-and-blocks",
  Radiofrequency: "radiofrequency-ablation",
  "Targeted / Image Guided Orthobiologics": "regenerative-medicine-treatment",
  "Non-Surgical Image Guided Orthopaedics": "non-surgical-injections-and-blocks",
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The treatment pages behind a hub's approach tabs, deduped and resolvable. */
export function treatmentsForCondition(
  labels: { label: string }[],
  limit = 4,
): TreatmentPage[] {
  const resolved = labels
    .map((t) => treatmentBySlug(TREATMENT_SLUG[t.label] ?? slugify(t.label)))
    .filter((t): t is TreatmentPage => Boolean(t));
  // Two labels can name the same page, which rendered the card twice.
  return [...new Map(resolved.map((t) => [t.slug, t])).values()].slice(0, limit);
}

/**
 * Treatment photographs that show a knee. Printed on knee pages only. The
 * hub data still shares them (see data/conditionPages.ts), but a knee on a
 * migraine page says the wrong thing. A treatment that loses its photograph
 * is drawn without one.
 */
export const KNEE_PHOTOS = new Set([
  "/images/treatments/prolotherapy.webp",
  "/images/clinic/knee-injection.webp",
  "/images/treatments/physiotherapy.png",
]);

/** A treatment's own URL, which nests under its hub when it has one. */
export const treatmentHref = (t: TreatmentPage) =>
  t.parent ? `/${t.parent}/${t.slug}/` : `/${t.slug}/`;
