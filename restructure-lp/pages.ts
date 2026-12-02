import { conditionPages } from "@/restructure-lp/data/conditionPages";
import { classicLandingPages } from "@/restructure-lp/data/landingClassic";
import { lpConditionRecords } from "@/restructure-lp/data/landing";
import { lpKneePainRecord } from "@/restructure-lp/data/landing/knee-pain";
import { lpBackPainRecord } from "@/restructure-lp/data/landing/back-and-spine-pain";
import { lpShoulderAndNeckPainRecord } from "@/restructure-lp/data/landing/shoulder-and-neck-pain";
import { lpDescription, lpTitle } from "@/restructure-lp/data/landing/lpMeta";
import { painRecord } from "@/restructure-lp/data/landing/pain-treatment";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";

/**
 * The /lp/{slug}-v2/ pages: the landing page design of the `restructure`
 * branch, beside the page at /lp/{slug}/, so the client can compare the two.
 * This folder is a copy of the files those pages use on that branch, so the
 * rest of the site does not change. Delete the folder when one design wins.
 *
 * /lp/knee-pain/, /lp/back-pain/ and /lp/shoulder-and-neck-pain/ show the
 * campaign records (next.config.mjs rewrites), so their -v2 pages do too.
 */
/** The record with "-v2" on its tracking page keys, so a call or a lead says which design sent it. */
const tagged = (r: LandingRecord): LandingRecord => ({
  ...r,
  lanes: { ...r.lanes, page: r.lanes.page.endsWith("-v2") ? r.lanes.page : `${r.lanes.page}-v2` },
  ...(r.callbackPage && {
    callbackPage: r.callbackPage.endsWith("-v2") || r.callbackPage.endsWith("_v2")
      ? r.callbackPage
      : `${r.callbackPage}-v2`,
  }),
});

const campaign = (slug: string, record: LandingRecord) => {
  const hero = classicLandingPages[slug].hero;
  return { record: tagged(record), title: `${hero.h1Lead} ${hero.h1Rest} | Alleviate Pain Clinic`, description: hero.sub };
};

const painTitle = "Non-Surgical Pain Treatment in Bangalore | Alleviate Pain Clinic";
const painDescription =
  "Targeted, image-guided non-surgical treatments by specialist pain physicians, physiotherapists, clinical nutritionists and psychologists across 5 clinics in Bengaluru.";
const painClinicTitle = "Pain Clinic in Bangalore | Specialist Non-Surgical Relief";
const painClinicDescription =
  "Alleviate Pain Clinic offers targeted, image-guided non-surgical relief across 5 clinics in Bengaluru.";

export const v2Pages: Record<string, { record: LandingRecord; title: string; description: string }> = {
  ...Object.fromEntries(
    Object.keys(conditionPages).map((slug) => [
      `${slug}-v2`,
      { record: tagged(lpConditionRecords[slug]), title: lpTitle(conditionPages[slug].hero.h1), description: lpDescription(slug) },
    ]),
  ),
  "knee-pain-v2": campaign("knee-pain", lpKneePainRecord),
  "back-pain-v2": campaign("back-pain", lpBackPainRecord),
  "shoulder-and-neck-pain-v2": campaign("shoulder-and-neck-pain", lpShoulderAndNeckPainRecord),
  "pain-v2": {
    record: tagged(painRecord),
    title: painTitle,
    description: painDescription,
  },
  "pain-clinic-v2": {
    record: {
      ...tagged(painRecord),
      lanes: { ...painRecord.lanes, page: "lp-pain-clinic-v2" },
      callbackPage: "lp_pain_clinic_v2",
    },
    title: painClinicTitle,
    description: painClinicDescription,
  },
};

/**
 * The /lp/{slug}-treatment/ pages: each -v2 page with the doctors as the grid
 * of before the reel, each photo as wide as its column (`doctors: "grid"`), for
 * the client to compare on 28 Oct 2026. Their own tracking keys, "-treatment".
 * They were the -v3 pages until 29 Oct 2026, and next.config.mjs redirects those.
 */
export const treatmentPages: typeof v2Pages = Object.fromEntries(
  Object.entries(v2Pages).map(([slug, p]) => {
    const rename = (key: string) => key.replace(/-v2$/, "-treatment").replace(/_v2$/, "_treatment");
    const { record } = p;
    return [
      rename(slug),
      {
        ...p,
        record: {
          ...record,
          lanes: { ...record.lanes, page: rename(record.lanes.page) },
          ...(record.callbackPage && { callbackPage: rename(record.callbackPage) }),
          variants: { doctors: "grid" },
        },
      },
    ];
  }),
);

/**
 * The pages that show the "Compare designs" switcher and honour its query, by
 * the record's tracking page key (`lanes.page`): every -v2 and -treatment page, so a new one
 * joins by itself (LP-VARIANTS-PLAN.md, round 2). The old /lp/{slug}/ pages
 * and the hub pages are not here, and always draw `current`.
 */
export const COMPARE_PAGES: readonly string[] = [...Object.values(v2Pages), ...Object.values(treatmentPages)].map((p) => p.record.lanes.page);
