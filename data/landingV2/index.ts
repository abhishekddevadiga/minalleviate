import { checkedCms } from "./cmsGuard";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/landingV2-index.json";

import type { LandingV2Record } from "./record";
import { backAndSpinePainV2 } from "./back-and-spine-pain";
import { neckPainV2 } from "./neck-pain";
import { shoulderV2 } from "./shoulder";
import { kneePainV2 } from "./knee-pain";
import { elbowPainV2 } from "./elbow-pain";
import { handAndWristPainV2 } from "./hand-and-wrist-pain";
import { hipPainV2 } from "./hip-pain";
import { footAndAnklePainV2 } from "./foot-and-ankle-pain";
import { headachesV2 } from "./headaches";
import { chronicPainV2 } from "./chronic-pain";

/**
 * The record of each /lp/{condition}/ page, by the slug in the URL. The keys
 * are the keys of `conditionPages`, which is what the route builds from.
 */
export const lpConditionRecords: Record<string, LandingV2Record> = checkedCms(cms, "lpConditionRecords", {
  "back-and-spine-pain": backAndSpinePainV2,
  "neck-pain": neckPainV2,
  // The approved record itself. Only the callback form's page name differs
  // from /lp-shoulder-v2/, so a lead says which of the two pages sent it.
  "shoulder-pain": { ...shoulderV2, callbackPage: shoulderV2.lanes.page },
  "knee-pain": kneePainV2,
  "elbow-pain": elbowPainV2,
  "hand-and-wrist-pain": handAndWristPainV2,
  "hip-pain": hipPainV2,
  "foot-and-ankle-pain": footAndAnklePainV2,
  headaches: headachesV2,
  "chronic-pain": chronicPainV2,
});
