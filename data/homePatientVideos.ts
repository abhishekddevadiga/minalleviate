/**
 * Patient videos on the home page (client, 27 Nov 2026: testimonials on the
 * home page). Three of the clinic's own YouTube clips, from the patient reels
 * main keeps in data/conditionPages.ts (videoTestimonials).
 *
 * Chosen so nothing on the card makes a claim (NMC: factual only):
 * - the YouTube title has no result in it ("90% relief", "Pain-Free",
 *   "Miracle" titles are left out);
 * - the YouTube thumbnail has no claim on it. Several carry the "Walk in,
 *   walk out, pain free" or "Instability fixed" artwork, so those are out.
 * The card shows a still cut from the thumbnail inside its frame (no logo,
 * no artwork), saved in public/images/home/testimonials/, so the page loads
 * nothing from YouTube until a visitor plays a clip.
 *
 * `title` is the clip's YouTube title, as the player shows it. `who` and
 * `about` are what the card says: the patient's name where the title gives
 * it, and the pain the reel files the clip under. Nothing more.
 */
import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/homePatientVideos.json";

export type HomePatientVideo = {
  id: string;
  title: string;
  who: string;
  about: string;
  poster: string;
};

export const homePatientVideos: HomePatientVideo[] = fromCms(cms, "homePatientVideos", [
  {
    id: "RDeoD7n7EbI",
    title: "Happy Patient - Rajendra Kumar",
    who: "Rajendra Kumar",
    about: "Back pain",
    poster: "/images/home/testimonials/yt-rajendra-kumar-2026-11-27.webp",
  },
  {
    id: "V6oK6GNVTkI",
    title: "Jayanthi's Knee Pain Recovery Story",
    who: "Jayanthi",
    about: "Knee pain",
    poster: "/images/home/testimonials/yt-jayanthi-2026-11-27.webp",
  },
  {
    id: "_hnI0n5x5Zo",
    title: "Neck & Back Pain Treatment - Patient Testimonial",
    who: "A patient",
    about: "Neck and back pain",
    poster: "/images/home/testimonials/yt-neck-and-back-2026-11-27.webp",
  },
]);
