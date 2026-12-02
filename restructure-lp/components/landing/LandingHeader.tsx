import Image from "next/image";
import logoLockup from "@/public/images/brand/logo-lockup.png";
import LeadMagnetTicker from "@/restructure-lp/components/landing/LeadMagnetTicker";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";

/**
 * The header of a paid landing page, rather than components/layout/Header.
 *
 * It set the two changes below first; once the client approved them, the
 * sitewide Header took both too. It stays separate because Header also
 * renders the navigation and FloatingWhatsApp, which this page does not carry:
 *
 *   No TopBar. The dark strip above the brand carried Call and WhatsApp, and
 *   on this page both lanes are already permanent — FloatingCall on desktop,
 *   MobileCTABar on phones — so it was a third copy of the same two links
 *   taking the first 40px of every screen.
 *
 *   A taller bar. The logo was set at 40px against a 265x220 lockup, which
 *   renders it 48px wide: legible as a mark, not as a name. With the strip
 *   gone there is room to give it half again.
 *
 * Both widths use the horizontal lockup — mark beside the wordmark, as the
 * client's brand sheet draws it — cut from their 2295px artwork, so it stays
 * sharp at DPR 3. The other headers now use it too.
 */
export default function LandingHeader({
  concernDefault,
  scanIncluded = true,
}: {
  concernDefault: string;
  /** Whether the page's first consultation includes the ultrasound scan. */
  scanIncluded?: boolean;
}) {
  return (
    <div className="sticky top-0 z-[60]">
      <header className="relative bg-teal shadow-[0_1px_0_rgba(35,70,84,.2)]">
        <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-6 py-[22px] max-[900px]:py-4 max-[600px]:py-[14px]">
          {/* Brand only — deliberately not a link. There is no route off a
              paid landing page. No aria-label: a span has no role to carry
              it, and the image's alt already names the clinic (a11y F4). */}
          <span className="flex min-w-0 items-center">
            <Image
              src={logoLockup}
              alt="Alleviate Pain Clinic"
              priority
              // 56px tall on desktop (~328px wide), matching the weight the
              // brand has on the main site's header. 40px on tablets, 30px on
              // phones, where "Book Consultation" has to fit beside it.
              sizes="(max-width: 600px) 176px, (max-width: 900px) 235px, 330px"
              className="block h-[56px] w-auto max-w-full object-contain object-left max-[900px]:h-[40px] max-[600px]:h-[30px]"
            />
          </span>

          <BookingModal
            concernDefault={concernDefault}
            location="header"
            // `whitespace-nowrap`: the bigger logo leaves the button about
            // 170px on a 390px screen, and "Book Consultation" wrapped to two
            // lines, which made the button taller than the brand beside it.
            className="press cursor-pointer whitespace-nowrap rounded-[10px] border-0 bg-lime px-7 py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover max-[900px]:px-[14px] max-[900px]:py-[10px] max-[900px]:text-[13.5px]"
          >
            Book Consultation
          </BookingModal>
        </div>
      </header>

      <LeadMagnetTicker scan={scanIncluded} />
    </div>
  );
}
