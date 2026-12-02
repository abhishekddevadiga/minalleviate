/**
 * What else belongs on a treatment page: the conditions it is used for, and the
 * blog posts written about those conditions.
 *
 * A treatment page linked only to its siblings — a dead end. The conditions come
 * from the page's own copy rather than a hand-kept table: the caudal injections
 * page says it treats "sciatica, herniated discs, bone spurs", and both of those
 * first two are pages we publish.
 *
 * This is a lookup against a closed vocabulary, not fuzzy matching. Only the
 * names of conditions that actually have a page count, matched whole-word, and
 * the ones too generic to mean anything on their own are excluded by name. A
 * wrong guess here sends a patient from a procedure to a condition it does not
 * treat, which is worse than no link at all.
 */

import { blogPosts, type BlogPost } from "@/data/blog";
import { conditionPages, type ConditionPage } from "@/data/conditionPages";
import { innerConditions, type InnerCondition } from "@/data/innerConditions";
import { treatmentBySlug, type TreatmentPage } from "@/data/treatments";
import { blogsForCondition } from "@/data/conditionLinks";

export type ConditionLink = { name: string; href: string };

/**
 * Names that match too much to be evidence of anything.
 *
 * "Arthritis" is a sub-condition of the knee hub and also the word every
 * regenerative and injection page uses generically; "Trigger Point" is both a
 * chronic-pain page and the name of an injection. Matching either would put
 * "Knee Arthritis" on the ozone page because it mentions arthritic joints.
 */
const TOO_GENERIC = new Set(["Arthritis", "Trigger Point", "Chronic Pain"]);

/**
 * Spellings the old site uses that differ from ours. Each is the source's own
 * text on the left — two are misspellings it never fixed — so a page that names
 * a condition still resolves to it.
 */
const ALIASES: Record<string, string> = {
  "Plantar Fasciitis": "plantar-fascitis",
  Fibromyalgia: "fibromyagia",
  Sciatica: "lumbar-radiculopathy-sciatica",
  "Herniated Disc": "herniated-discs",
  "Tennis Elbow": "tennis-elbow-lateral-epicondylitis",
  "Golfer's Elbow": "golfers-elbow-medial-epicondylitis",
  "Carpal Tunnel": "carpal-tunnel-syndrome",
};

const innerHref = (c: InnerCondition) => `/${c.parent}/${c.slug}/`;
const hubHref = (c: ConditionPage) => `/${c.slug}/`;

/** Normalise the apostrophes and spacing the two sides spell differently. */
const norm = (s: string) => s.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every name worth looking for, most specific first so a sub-condition beats
 *  the hub it sits under when a page names both. */
const VOCABULARY: { test: RegExp; link: ConditionLink }[] = [
  ...Object.entries(ALIASES).flatMap(([spelling, slug]) => {
    const c = innerConditions.find((x) => x.slug === slug);
    return c ? [{ spelling, link: { name: c.name, href: innerHref(c) } }] : [];
  }),
  ...innerConditions
    .filter((c) => !TOO_GENERIC.has(c.name))
    .map((c) => ({ spelling: c.name, link: { name: c.name, href: innerHref(c) } })),
  ...Object.values(conditionPages)
    .filter((c) => !TOO_GENERIC.has(c.breadcrumb))
    .map((c) => ({ spelling: c.breadcrumb, link: { name: c.breadcrumb, href: hubHref(c) } })),
]
  .filter((e) => norm(e.spelling).length > 5)
  .sort((a, b) => b.spelling.length - a.spelling.length)
  .map((e) => ({
    test: new RegExp(`\\b${escape(norm(e.spelling)).replace(/ /g, "\\s+")}\\b`, "i"),
    link: e.link,
  }));

/** All the prose on a treatment page, as one string to search. */
const copyOf = (t: TreatmentPage) =>
  norm(
    [
      ...t.sections.flatMap((s) => [s.heading ?? "", ...(s.paragraphs ?? []), ...(s.bullets ?? [])]),
      ...t.faqs.flatMap((f) => [f.q, f.a, ...(f.bullets ?? [])]),
    ].join(" "),
  );

function named(t: TreatmentPage, limit: number): ConditionLink[] {
  const copy = copyOf(t);
  const out: ConditionLink[] = [];
  for (const { test, link } of VOCABULARY) {
    if (out.length >= limit) break;
    if (!test.test(copy) || out.some((o) => o.href === link.href)) continue;
    out.push(link);
  }
  return out;
}

/**
 * The conditions this treatment is used for, taken from the page's own copy,
 * falling back to what its hub says the family treats.
 *
 * The fallback is the hub page only — never the other procedures under it.
 * Pooling the twenty-one injection pages put the same six conditions on
 * fourteen of them: migraines on the viscosupplementation page, knee pain on a
 * cervical radiofrequency one. A hub, by contrast, is stating what the whole
 * family is for, which is true of each procedure in it — the endoscopic spine
 * hub names herniated discs, neck pain and sciatica, and all four of its
 * procedures treat exactly those.
 *
 * A page whose hub says nothing either renders no condition list. That is the
 * honest result: the source genuinely does not say, and a plausible guess is
 * still a guess about someone's treatment.
 */
export function conditionsForTreatment(t: TreatmentPage, limit = 6): ConditionLink[] {
  const own = named(t, limit);
  if (own.length || !t.parent) return own;
  const hub = treatmentBySlug(t.parent);
  return hub ? named(hub, limit) : [];
}

/**
 * Posts written about the conditions this treatment addresses, deduped.
 *
 * Routed through blogsForCondition() so the two pages draw from one rule: a post
 * filed under the spine hub reaches the epidural page the same way it reaches
 * the herniated-disc page.
 */
export function blogsForTreatment(t: TreatmentPage, limit = 3): BlogPost[] {
  // Both link shapes start with the hub: "/knee-pain/" and
  // "/knee-pain/knee-arthritis/" alike, so the first segment is what to ask for.
  const hubs = new Set(conditionsForTreatment(t, 8).map((c) => c.href.split("/")[1]));
  const seen = new Set<string>();
  const out: BlogPost[] = [];
  for (const hub of hubs) {
    for (const post of blogsForCondition(hub, limit)) {
      if (seen.has(post.slug)) continue;
      seen.add(post.slug);
      out.push(post);
      if (out.length >= limit) return out;
    }
  }
  return out;
}
