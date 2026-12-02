/**
 * Condition-agnostic video reels, for pages that aren't about one body part.
 *
 * The condition pages each show their own clips, and the twenty condition×branch
 * clinic pages reuse those. But the home page and the five branch hubs cover
 * everything we treat, so they need a spread instead — built here once so the
 * home reel and the branch reels can't drift apart.
 *
 * Both lists dedupe by video id: several clips are attached to more than one
 * condition, and the same face twice in one carousel looks like a bug.
 */

import {
  knee, shoulder, back, neck, hip, chronic, handWrist, footAnkle,
  type ConditionPage, type VideoTestimonial,
} from "@/data/conditionPages";

const take = (c: ConditionPage, key: "videoTestimonials" | "doctorVideos", n = 1) =>
  (c[key] ?? []).slice(0, n);

const dedupe = (vs: VideoTestimonial[]) =>
  Array.from(new Map(vs.map((v) => [v.id, v])).values());

/**
 * Patient stories. Weighted to knee — our strongest and most numerous stories —
 * then one each from the other conditions so the reel reads as a whole practice.
 */
export const generalPatientVideos = dedupe([
  ...take(knee, "videoTestimonials", 8),
  ...take(shoulder, "videoTestimonials"),
  ...take(back, "videoTestimonials"),
  ...take(hip, "videoTestimonials"),
  ...take(neck, "videoTestimonials"),
  ...take(chronic, "videoTestimonials"),
  ...take(handWrist, "videoTestimonials"),
  ...take(footAnkle, "videoTestimonials"),
]);

/**
 * Educational clips from the specialists. Only four hubs carry `doctorVideos`
 * (knee, back, neck, shoulder), which are also exactly the four conditions the
 * branch clinic pages cover — so this reel and those pages draw on one library.
 */
export const generalDoctorVideos = dedupe([
  ...take(knee, "doctorVideos", 3),
  ...take(back, "doctorVideos", 3),
  ...take(neck, "doctorVideos", 2),
  ...take(shoulder, "doctorVideos", 2),
]);
