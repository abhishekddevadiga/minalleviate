import type { Metadata } from "next";
import LandingV2Lp from "@/components/landing-v2/LandingV2Lp";
import GoogleAdsTag from "@/components/analytics/GoogleAdsTag";
import { classicLandingPages } from "@/data/landingClassic";
import { lpShoulderAndNeckPainV2 } from "@/data/landingV2/shoulder-and-neck-pain";

/**
 * Campaign landing page at the URL the Google Ads campaigns already point at,
 * in the v2 design. The body is the shoulder record; the headline, the page
 * title and the tracking key are this route's own. See
 * data/landingV2/shoulder-and-neck-pain.ts for why it is not a record of its
 * own.
 *
 * noindex, like every other landing page here: it repeats the treatment, doctor
 * and FAQ copy the canonical condition pages rank on, and paid traffic arrives
 * by ad click rather than by ranking.
 */
const data = classicLandingPages["shoulder-and-neck-pain"];

export const metadata: Metadata = {
  title: `${data.hero.h1Lead} ${data.hero.h1Rest} | Alleviate Pain Clinic`,
  description: data.hero.sub,
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <LandingV2Lp record={lpShoulderAndNeckPainV2} />
      <GoogleAdsTag />
    </>
  );
}
