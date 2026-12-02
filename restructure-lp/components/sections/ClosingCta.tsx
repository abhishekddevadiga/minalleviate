import type { ReactNode } from "react";
import { site } from "@/restructure-lp/data/site";
import { whatsappHref, type LaneConfig } from "@/restructure-lp/data/conversion";
import { LongArrowRight, PhoneIcon, WhatsAppIcon } from "@/restructure-lp/components/icons";
import LaneLink from "@/restructure-lp/components/ui/LaneLink";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import { pillOutline, pillPrimary } from "@/restructure-lp/components/ui/tokens";

/**
 * The closing "book a consultation" card, from the client's mock-up: lime on
 * the page, azure type.
 *
 * One component for the home page and the v2 condition template.
 *
 * It has no top padding. The band above it supplies the gap with its own
 * bottom padding, and the card's edge marks the new section. A caller with no
 * such band above adds top padding through `band`.
 *
 * The tracking contract is the caller's: `lanes.page` and `location` go to
 * every LaneLink unchanged.
 */
export default function ClosingCta({
  // The old default, "Get back to doing what you love", promises an outcome
  // (NMC review R12). The landing pages still pass it: their copy waits for
  // the client.
  heading = (
    <>
      Talk to a <em className="italic">pain specialist</em>
    </>
  ),
  sub,
  lanes,
  location,
  whatsapp = false,
  modalConcern,
  band = "bg-cream",
  id,
  phone = site.phone,
  phoneHref = site.phoneHref,
}: {
  /** A node, because the default sets its last four words in italic. */
  heading?: ReactNode;
  sub: string;
  /** `page` for tracking, plus the book and WhatsApp targets. */
  lanes: LaneConfig;
  /** Tracking `location` of every action on the card. */
  location: string;
  /** Add the WhatsApp action. The home page has it; the ad landing pages do not. */
  whatsapp?: boolean;
  /**
   * Set on ad landing pages: the book action opens the callback modal with this
   * concern preselected, because a paid page has no route off it. Unset, the
   * book action is a link to `lanes.bookHref`.
   */
  modalConcern?: string;
  /** Background of the band, and top padding where no band above supplies the gap. */
  band?: string;
  /** Anchor for in-page links. Brings a scroll margin for the sticky header. */
  id?: string;
  /** The number the call action dials. A branch page passes its own clinic's. */
  phone?: string;
  phoneHref?: string;
}) {
  const book = (
    <>
      Book your consultation
      <LongArrowRight size={16} />
    </>
  );

  return (
    <section id={id} className={`reveal-section ${id ? "scroll-mt-[120px] " : ""}${band} pb-14 max-[600px]:pb-10`}>
      <div className="mx-auto max-w-content px-6">
        <div className="rounded-[24px] bg-lime px-8 py-14 text-center max-[600px]:px-5 max-[600px]:py-10">
          <h2 className="font-display text-[44px] font-light leading-[1.15] tracking-[-.4px] text-azure max-[900px]:text-[36px] max-[600px]:text-[29px]">
            {heading}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.6] text-azure/75">{sub}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {modalConcern !== undefined ? (
              <BookingModal
                concernDefault={modalConcern}
                location={location}
                className={`${pillPrimary} max-[600px]:w-full`}
              >
                {book}
              </BookingModal>
            ) : (
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location={location}
                page={lanes.page}
                className={`${pillPrimary} max-[600px]:w-full`}
              >
                {book}
              </LaneLink>
            )}
            <LaneLink
              lane="call"
              href={phoneHref}
              location={location}
              page={lanes.page}
              className={`${pillOutline} max-[600px]:w-full`}
            >
              <PhoneIcon size={16} />
              Call {phone}
            </LaneLink>
            {whatsapp && (
              <LaneLink
                lane="whatsapp"
                href={whatsappHref(lanes.waMessage)}
                location={location}
                page={lanes.page}
                target="_blank"
                rel="noopener noreferrer"
                className={`${pillOutline} max-[600px]:w-full`}
              >
                <WhatsAppIcon size={16} />
                Chat on WhatsApp
              </LaneLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
