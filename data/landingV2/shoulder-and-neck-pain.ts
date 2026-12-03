import { checkedCms } from "./cmsGuard";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/landingV2-shoulder-and-neck-pain.json";

import { conditionLanes } from "@/data/conversion";
import { campaignRecord } from "./build";
import { shoulderV2 } from "./shoulder";

/**
 * /lp-shoulder-and-neck-pain/ in the v2 design.
 *
 * It is the shoulder record, ./shoulder.ts, under this route's own headline
 * and tracking key. Not a new shoulder-plus-neck record, because the page it
 * replaces was already a shoulder page with "& Neck" in its headline: all
 * nine of its conditions and all of its treatments were of the shoulder, and
 * its booking form preselected "Shoulder Pain". The neck gets the headline
 * and subhead, which name both and are the route's today. Someone with neck
 * pain alone is better served by /lp/neck-pain/.
 */

export const lpShoulderAndNeckPainV2 = checkedCms(cms, "lpShoulderAndNeckPainV2", campaignRecord(shoulderV2, {
  classicKey: "shoulder-and-neck-pain",
  // The pill this route's hero has today.
  eyebrow: "SURGERY-FREE SHOULDER CARE",
  // The route names both, so the hook does too.
  headline: {
    h1Lead: "Struggling to Turn Your Head or Lift Your\u00A0Arm?",
    h1Accent: "Shoulder & Neck Pain Relief Without Surgery.",
  },
  lanes: {
    ...conditionLanes["shoulder-pain"],
    page: "lp-shoulder-and-neck-pain",
    waMessage: "Hi, I want to know more about non-surgical treatment for shoulder and neck pain.",
  },
}));
