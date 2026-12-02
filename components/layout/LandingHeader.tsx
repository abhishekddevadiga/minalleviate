import Image from "next/image";
import logoWhite from "@/public/images/logo-white.png";
// Horizontal split of the same lockup, used on phones to keep the header short.
import logoMark from "@/public/images/logo-mark-white.png";
import logoWordmark from "@/public/images/logo-wordmark-white.png";
import TopBar from "@/components/layout/TopBar";
import LeadMagnetTicker from "@/components/layout/LeadMagnetTicker";
import BookingModal from "@/components/ui/BookingModal";
import type { LaneConfig } from "@/data/conversion";

/**
 * Locked-down header for standalone campaign landing pages: brand + a single
 * Book Consultation action (opens the callback popup). No site navigation, so
 * paid traffic can't wander off the page. Call and WhatsApp stay in the top bar
 * — those convert rather than navigate — but the branch links are off, and the
 * consultation items ride a ticker
 * below the bar — inside the sticky stack, so they stay on screen the whole way
 * down the page.
 */
export default function LandingHeader({
  concernDefault,
  lanes,
}: {
  concernDefault: string;
  lanes: LaneConfig;
}) {
  return (
    <div className="sticky top-0 z-[60]">
      <TopBar variant="condition" waMessage={lanes.waMessage} page={lanes.page} showClinics={false} />

      <header className="relative bg-teal shadow-[0_1px_0_rgba(35,70,84,.2)]">
        {/* Matches Header: tighter padding on phones now the lockup is horizontal.
              Shorter than Header on desktop too — the offer ticker sits directly
              below and the pair was eating too much of the fold. */}
        <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-6 py-[12px] max-[900px]:py-[6px]">
          {/* Brand only — deliberately not a link (no route off this page). */}
          <span className="flex items-center py-0" aria-label="Alleviate Pain Clinic">
            <Image src={logoWhite} alt="Alleviate Pain Clinic" priority sizes="120px" className="block h-10 w-auto max-[900px]:hidden" />
            <span className="hidden items-center gap-[9px] max-[900px]:inline-flex">
              <Image src={logoMark} alt="" aria-hidden priority sizes="36px" className="block h-8 w-auto" />
              <Image src={logoWordmark} alt="Alleviate Pain Clinic" priority sizes="100px" className="block h-[15px] w-auto" />
            </span>
          </span>

          <BookingModal
            concernDefault={concernDefault}
            className="press cursor-pointer rounded-[10px] border-0 bg-lime px-5 py-[9px] font-sans text-[14.5px] max-[900px]:px-4 max-[900px]:py-[8px] max-[900px]:text-[13.5px] font-bold text-ink hover:bg-lime-hover"
          >
            Book Consultation
          </BookingModal>
        </div>
      </header>

      <LeadMagnetTicker />
    </div>
  );
}
