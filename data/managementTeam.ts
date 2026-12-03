/**
 * The /management-team page.
 *
 * Copy is the live page's, verbatim. It migrated as four headings and a bullet
 * list rendered in one narrow prose column, which for a page named after the
 * founders showed no founders at all — the three photo cards were only ever on
 * /about-us. The founders themselves come from managementSection in
 * data/aboutPage.ts rather than being listed again here.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/managementTeam.json";
export const managementHero = fromCms(cms, "managementHero", {
  eyebrow: "Dreamers to Doers",
  title: "Founders at the Helm of Alleviate Pain Clinic",
  // Not the first line of `intro` — the hero and the section beneath it were
  // printing the same sentence twice, a paragraph apart.
  lead:
    "Three clinicians who trained in the UK, saw how pain was being treated there, and came back to build the same standard of care here.",
});

/** Heading for the founders section. The hero already carries the page title. */
export const foundersHeading = fromCms(cms, "foundersHeading", "Meet the founders");

export const intro = fromCms(cms, "intro", [
  "Our aspiration is to emerge as a prominent leader and preferred provider within the Indian subcontinent, specializing in pain management, spine care, and regenerative medicine.",
  "We are committed to consistently upholding the principles of patient-centric service and adopting a multidisciplinary approach to patient care. Our mission is to make a positive impact on the physical and mental well-being of all those we have the privilege to serve.",
]);

export const visionMission = fromCms(cms, "visionMission", [
  {
    heading: "Founder's Vision",
    body:
      "To become a leader and provider of choice on the Indian subcontinent in the fields of pain management, spine care and regenerative medicine.",
  },
  {
    heading: "Founder's Mission",
    body:
      "Always strive to uphold the pillars of patient centric service and a multidisciplinary approach towards patient care, to positively impact the physical and mental health of all we serve.",
  },
]);

export const whyHeading = fromCms(cms, "whyHeading", "Why we do what we do?");

export const whyReasons = fromCms(cms, "whyReasons", [
  "The field of pain management is still in its infancy in India and through Alleviate we aim to offer a definitive yet simple solution to physical pain.",
  "Alleviate wishes to reduce the dependency on long term pain medication, that comes with its side effects.",
  "To restrict the ease with which people opt for surgeries to tackle pain.",
  "To incorporate a comprehensive physical therapy regime in the daily lives of those suffering from chronic pain in parts like the back, neck, knees, etc.",
  "In order to provide people with post-surgery day care procedures in a comfortable setting, improving their daily quality of life index.",
]);
