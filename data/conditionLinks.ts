/**
 * What else belongs on a condition page: the treatments that address it, the
 * blog posts written about it, and the reviews from patients treated for it.
 *
 * All three already exist in the repo and none of them were reachable from a
 * condition page. Derived rather than re-listed, so adding a blog post or a
 * sub-condition surfaces it automatically.
 */

import { blogPosts, type BlogPost } from "@/data/blog";
import { treatmentBySlug, type TreatmentPage } from "@/data/treatments";
import { innerByParent } from "@/data/innerConditions";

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
 * The treatment photographs that show a knee. A page about another region
 * shows none of these (see data/landingV2/build.ts).
 */
export const KNEE_PHOTOS = new Set([
  "/images/treat-prolotherapy-new.webp",
  "/images/treat-viscosupplementation.png",
  "/images/treat-physiotherapy.png",
]);

/** A treatment's own URL, which nests under its hub when it has one. */
export const treatmentHref = (t: TreatmentPage) =>
  t.parent ? `/${t.parent}/${t.slug}/` : `/${t.slug}/`;

/**
 * Reviews from patients treated for this condition.
 *
 * A hub has none of its own — the live hub pages show two generic lines — so it
 * borrows from its sub-conditions, which each carry real Google reviews for
 * their specific complaint. Deduped: the same review is often shown on several
 * sibling pages.
 */
export function reviewsForCondition(hubSlug: string, limit = 6) {
  const seen = new Set<string>();
  const out: { name: string; quote: string }[] = [];
  for (const c of innerByParent(hubSlug)) {
    for (const r of c.reviews ?? []) {
      const key = r.quote.slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r);
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/**
 * Educational clips for a hub's "Listen From Our Doctors" reel.
 *
 * Six of the ten hubs have no `doctorVideos` of their own, so that section
 * simply never rendered. Their sub-condition pages do carry clips — and those
 * are a body-area reel at source rather than a per-condition one (all three
 * neck pages share the same six), which is exactly what a hub wants.
 *
 * A hub's own list still wins where it has one; this only fills the gap.
 */
export function doctorVideosForCondition(
  hubSlug: string,
  own: { id: string; title: string }[] | undefined,
  limit = 8,
) {
  if (own?.length) return own;
  const seen = new Set<string>();
  const out: { id: string; title: string }[] = [];
  for (const c of innerByParent(hubSlug)) {
    for (const v of c.videos ?? []) {
      if (seen.has(v.id)) continue;
      seen.add(v.id);
      out.push(v);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
