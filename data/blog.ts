// Blog content model. The reusable template
// (components/blog/BlogPost.tsx) renders any post authored to this shape.
//
// Per the SEO brief (§2): TOC is generated from `sections`; FAQs collapse by
// default; `section.html` carries per-blog interlinks (the SEO team adds <a>
// tags blog-by-blog); `section.youtube` embeds a section-specific video;
// `section.cta` drops a mid-scroll "Still in pain?" prompt; `related` renders
// the 3–4 relevant-blog tiles.

export type BlogSection = {
  id: string;
  heading: string;
  /** Paragraphs as HTML so per-blog interlinks (<a>) can be dropped in. */
  html: string;
  /** YouTube video id embedded inside this section. */
  youtube?: string;
  /**
   * Pictures published under this heading on the old site, with their real
   * pixel size so each renders at its own scale rather than being stretched to
   * the column width and cropped to fit.
   */
  figures?: { src: string; alt: string; width?: number; height?: number }[];
  /** Mid-scroll CTA rendered after this section. */
  cta?: { heading: string; sub: string };
};

/** `bullets` carries a migrated answer that was a list rather than a paragraph. */
export type BlogFaq = { q: string; a: string; bullets?: string[] };

export type BlogPost = {
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  author: { name: string; quals: string };
  /** Display date, e.g. "Jun 29, 2026". */
  date: string;
  readMins: number;
  heroImg: string;
  /**
   * The URL this post had on WordPress. Six posts carry a "/article/…" path:
   * those are the press pieces the /media page lists, which lived under a
   * separate post type. next.config.mjs 301s that prefix onto /blog/.
   */
  legacyPath?: string;
  excerpt: string;
  /** Lead paragraph shown before the first section. */
  intro: string;
  /** Standalone video shown right after the title (brief §2). */
  topVideo?: string;
  /** Pictures that sat above the first heading, and a clip embedded there. */
  introFigures?: { src: string; alt: string; width?: number; height?: number }[];
  introVideo?: string;
  /**
   * The article's own clips, from the video widgets the old theme places below
   * the post. Per-article rather than site furniture — 54 of the blog's 76 ids
   * appear on exactly one post.
   */
  videos?: { id: string; title: string }[];
  sections: BlogSection[];
  faqs: BlogFaq[];
  /** Slugs of 3–4 related posts. */
  related: string[];
};

export const blogCategories = [
  { label: "Back Pain", slug: "back-pain" },
  { label: "Knee Pain", slug: "knee-pain" },
  { label: "Neck Pain", slug: "neck-pain" },
  { label: "Shoulder Pain", slug: "shoulder-pain" },
  { label: "Hip Pain", slug: "hip-pain" },
  { label: "Elbow Pain", slug: "elbow-pain" },
  { label: "Hand & Wrist Pain", slug: "hand-and-wrist-pain" },
  { label: "Foot & Ankle Pain", slug: "foot-and-ankle-pain" },
  { label: "Headaches", slug: "headaches" },
  { label: "Chronic Pain", slug: "chronic-pain" },
  { label: "Nutrition", slug: "nutrition" },
  { label: "General", slug: "general" },
];

// Posts migrated from the WordPress site by scripts/migrate-posts.mjs. Kept as
// JSON rather than a TS literal purely for size — 313 posts as an object
// literal slows tsc down for nothing, since none of it is authored by hand.
import localPosts from "./blog-posts.json";
// Written by scripts/sanity-pull.mjs at build time when Sanity is connected.
// Empty means "not connected": the migrated posts above are used instead.
import cmsPosts from "./cms/blog-posts.json";

const migrated: BlogPost[] = cmsPosts.length ? (cmsPosts as unknown as BlogPost[]) : (localPosts as BlogPost[]);

/**
 * Template posts, not published content.
 *
 * Four sample posts used to live here to demonstrate the template while the
 * migration was in progress — and they shipped: published, indexed, and sitting
 * alongside the real migrated articles on the same topics, with one printing
 * "PLACEHOLDER - swap for a real clinic/treatment photo" as a visible caption.
 * They were duplicating live content for search as well as looking unfinished.
 *
 * The template they demonstrated is exercised by all 313 real posts, so nothing
 * is lost by removing them. Anything hand-authored in future goes here and wins
 * over a migrated post at the same slug.
 */
const authoredPosts: BlogPost[] = [];

/**
 * Authored posts win over migrated ones on a slug clash: the hand-written
 * versions are richer than what the old site had at the same URL.
 */
const authoredSlugs = new Set(authoredPosts.map((p) => p.slug));
export const blogPosts: BlogPost[] = [
  ...authoredPosts,
  ...migrated.filter((p) => !authoredSlugs.has(p.slug)),
];


export function postBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

/** Most recent posts (data is authored newest-first). */
export function recentPosts(excludeSlug?: string, limit = 4): BlogPost[] {
  return blogPosts.filter((p) => p.slug !== excludeSlug).slice(0, limit);
}
