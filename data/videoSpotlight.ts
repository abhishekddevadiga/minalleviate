/**
 * The /video-spotlight page — two reels of six, mirroring the live page.
 *
 * The old page embedded the clips bare, with no captions of any kind; the
 * titles here are the videos' own, so a thumbnail says what it is before you
 * click it.
 *
 * "Hear from our patient Mr Amruth" appears in both reels on the live site, and
 * that is kept: it is the newest clip as well as a patient story, so it earns
 * its place in each.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/videoSpotlight.json";
import type { VideoTestimonial } from "@/data/conditionPages";
import { testimonialVideos } from "@/data/testimonials";

/**
 * Our YouTube channel — both reels end with a link to it.
 *
 * Not the handle the old site links to. That one
 * (@alleviatepainmanagement2656) now 404s: the channel was renamed and the old
 * site's footer and "View more videos" buttons were never updated, so they send
 * people to a dead page.
 */
export const youtubeChannel = fromCms(cms, "youtubeChannel", "https://www.youtube.com/@alleviatepainclinic");

const amruth: VideoTestimonial = {
  id: "JvZV_6o6_AI",
  title: "Hear From Our Patient, Mr Amruth",
};

export const latestVideos: VideoTestimonial[] = fromCms(cms, "latestVideos", [
  { id: "Gpjni1w5fBk", title: "5 Easy Exercises to Relieve Biceps Tendinitis Pain" },
  { id: "Ht1vHBXRJgc", title: "What's Causing Your Knee Pain? Types and Causes - Dr. Shubha" },
  { id: "-YCI3n-yDn8", title: "Non-Surgical Solutions for Calcific Tendinitis" },
  amruth,
  { id: "-6-fX35z8Yg", title: "PRP Injections for Knee Recovery: How Many Do You Need?" },
  { id: "ttGjT_iNAC0", title: "Understanding ACL Tear - Dr. Swagatesh's Guide to Treatment" },
]);

/**
 * Patient stories. Five come straight from data/testimonials.ts rather than
 * being re-listed here, so the two pages can't fall out of step; the live
 * spotlight drops the hip-prolotherapy clip and opens with Mr Amruth instead.
 */
export const spotlightTestimonials: VideoTestimonial[] = [
  amruth,
  ...testimonialVideos.filter((v) => v.id !== "UzYMQlQVN60"),
];
