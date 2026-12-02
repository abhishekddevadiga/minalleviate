import { conditionPages } from "@/restructure-lp/data/conditionPages";
import type { LandingRecord } from "./record";
import { buildHubRecord } from "./build";
import { backAndSpinePainRecord } from "./back-and-spine-pain";
import { neckPainRecord } from "./neck-pain";
import { shoulderPainRecord } from "./shoulder-pain";
import { kneePainRecord } from "./knee-pain";
import { elbowPainRecord } from "./elbow-pain";
import { handAndWristPainRecord } from "./hand-and-wrist-pain";
import { hipPainRecord } from "./hip-pain";
import { footAndAnklePainRecord } from "./foot-and-ankle-pain";
import { headachesRecord } from "./headaches";
import { chronicPainRecord } from "./chronic-pain";
import { painRecord } from "./pain-treatment";

export { painRecord };

/**
 * The record of each /lp/{condition}/ page, by the slug in the URL. The keys
 * are the keys of `conditionPages`, which is what the route builds from.
 */
export const lpConditionRecords: Record<string, LandingRecord> = {
  "back-and-spine-pain": backAndSpinePainRecord,
  "neck-pain": neckPainRecord,
  // The approved record itself. Only the callback form's page name differs
  // from /lp-shoulder-v2/, so a lead says which of the two pages sent it.
  "shoulder-pain": { ...shoulderPainRecord, callbackPage: shoulderPainRecord.lanes.page },
  "knee-pain": kneePainRecord,
  "elbow-pain": elbowPainRecord,
  "hand-and-wrist-pain": handAndWristPainRecord,
  "hip-pain": hipPainRecord,
  "foot-and-ankle-pain": footAndAnklePainRecord,
  headaches: headachesRecord,
  "chronic-pain": chronicPainRecord,
};

/**
 * The record of each hub page at /{condition}/, by the same slug: the organic
 * build of the canonical copy (see `buildHubRecord`), under the hero photograph of
 * the landing record above. For the shoulder that is the client's own crops.
 */
export const hubRecords: Record<string, LandingRecord> = Object.fromEntries(
  Object.entries(lpConditionRecords).map(([slug, lp]) => [slug, buildHubRecord(conditionPages[slug], lp.hero.photo)]),
);
