/**
 * The /media page: press coverage, then the broadcast/press video reel.
 *
 * The articles need no data of their own. On WordPress the six press pieces
 * lived under a separate "article" post type, and the migration already pulled
 * all six into data/blog-posts.json — each keeping its press clipping as
 * `heroImg` and its old URL as `legacyPath`. Selecting on that prefix means the
 * page can't drift from the posts: nothing here to update when one changes.
 *
 * Deliberately no publication field. The old markup carried none — the outlet's
 * branding is printed inside the clipping image itself — so inventing one would
 * mean guessing which paper ran which piece.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/media.json";
import { blogPosts, type BlogPost } from "@/data/blog";
import type { VideoTestimonial } from "@/data/conditionPages";

/** The six press pieces, newest first (the posts are stored newest-first). */
export const pressArticles: BlogPost[] = blogPosts.filter((p) =>
  p.legacyPath?.startsWith("/article/"),
);

/**
 * The "Video/Press" block — the six clips in YouTube playlist
 * PL7k1YnpwC1AaXS2d845fAwDiwb9-VkTFx, which is what the old page's [wptube]
 * shortcode rendered. Broadcast interviews and explainers, not patient stories,
 * which is why they are here and not in data/testimonials.ts.
 */
export const pressVideos: VideoTestimonial[] = fromCms(cms, "pressVideos", [
  { id: "8trSUuqcXD8", title: "Knee Pain: Treatment Without Surgery - Dighvijay News" },
  { id: "CzRBp8KRniY", title: "Knee Osteoarthritis & Physiotherapy - Dr Khaja Javed Khan" },
  { id: "vW4v1tPceyQ", title: "Chronic Pain: Causes, Treatment & How to Manage It - Dr. Wiquar Ahmed" },
  { id: "uFmjltg4hck", title: "Post-Covid Bone & Joint Pain - Dr Khaja Javed Khan" },
  { id: "vzhIldxOPUc", title: "Pain Management for Cancer Patients" },
  { id: "n8H9PghYXTk", title: "How to Treat Arthritis: Signs, Symptoms and Management" },
]);
