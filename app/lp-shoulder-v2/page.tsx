import type { Metadata } from "next";
import LandingV2Lp from "@/components/landing-v2/LandingV2Lp";
import GoogleAdsTag from "@/components/analytics/GoogleAdsTag";
import { lpReviews, lpPatientVideos } from "@/lib/pageReviews";
import { shoulder } from "@/data/conditionPages";
import { shoulderV2 } from "@/data/landingV2/shoulder";
import { lpTitle } from "@/data/landingV2/lpMeta";

/**
 * Second design for the shoulder campaign landing page — the client's dark
 * reference layout, rendered in our palette. Same content as /lp/shoulder-pain/
 * and /lp-shoulder-and-neck-pain/, so it stands next to them for comparison
 * rather than replacing either.
 *
 * noindex, like every landing page here: it repeats the treatment, doctor and
 * FAQ copy the canonical /shoulder-pain/ page ranks on, and traffic arrives by
 * ad click rather than by ranking.
 */
export const metadata: Metadata = {
  title: lpTitle(shoulder.hero.h1),
  description: shoulder.hero.subhead,
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <LandingV2Lp record={shoulderV2} reviews={lpReviews("shoulder-pain")} videos={lpPatientVideos("shoulder-pain")} />
      <GoogleAdsTag />
    </>
  );
}
