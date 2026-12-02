import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import MobileCTABar from "@/restructure-lp/components/ui/MobileCTABar";
import FloatingCall from "@/restructure-lp/components/ui/FloatingCall";

import LandingBody from "./LandingBody";
import LandingHeader from "./LandingHeader";
import CompactFooter from "./CompactFooter";
import type { PageReview } from "@/lib/pageReviews";
import type { VideoTestimonial } from "@/data/conditionPages";

/**
 * The v2 template in the chrome of a paid landing page: the brand-only header,
 * the compact footer, the floating call button, the phone CTA bar, and the
 * callback popup at the awards band. No route leads off the page.
 *
 * Every /lp-*-v2/ route renders this. A condition hub page does not: it puts
 * <LandingBody /> between the sitewide Header and Footer instead.
 */
export default function LandingPage({ record, reviews, videos }: { record: LandingRecord; reviews?: PageReview[]; videos?: VideoTestimonial[] }) {
  const { lanes, concernDefault } = record;
  // The header strip offers an ultrasound scan. The back and neck pages
  // do not: their hero cards leave the scan out (`noScanChips` in
  // data/landing/build.ts). Read from the hero, so the two cannot disagree.
  const scanIncluded = record.hero.chips.some((c) => /ultrasound/i.test(c.title));

  return (
    // The bottom padding below 900px is the height of the fixed CTA bar, so
    // the bar never covers the foot of the footer.
    <div className="w-full bg-azure-deep [overflow-x:clip] max-[900px]:pb-[60px]">
      <LandingHeader concernDefault={concernDefault} scanIncluded={scanIncluded} />

      <LandingBody record={record} scrollPopup reviews={reviews} videos={videos} />

      <CompactFooter lanes={lanes} />
      {/* The reference pins a full-width bar to the foot of the viewport on
          desktop. It cost a strip of every screen for one phone number, so the
          call lane is back in the site's own corner button; phones keep the
          three-lane bar, which is the one surface that earns its height.
          It waits for the first scroll, so the first screen ends on the
          hero's figures rather than on the bar. */}
      <FloatingCall page={lanes.page} />
      <MobileCTABar lanes={lanes} landing concernDefault={concernDefault} afterScroll />
    </div>
  );
}
