"use client";

import Image from "next/image";
import Link from "next/link";
import type { Ref } from "react";
import logoLockup from "@/public/images/brand/logo-lockup.png";
import { THERAPY_REVIEW } from "@/restructure-lp/data/conversionContent";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import Placeholder from "@/restructure-lp/components/ui/Placeholder";
import { ArrowUpRight, PathIcon } from "@/restructure-lp/components/icons";
import { cols, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, headGap, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import { useSectionRef, useVariant } from "./VariantContext";
import { TreatmentsCarousel, TreatmentsChips } from "./cards/Treatments";

/** The most treatment cards one desktop row holds at full size. */
const TREATMENT_MAX_COLS = 3;
/**
 * Up to two rows of three. More than that go four to a row: seven as 4 + 3,
 * eight as 4 + 4. A hub page lists every treatment by name, and eight at three
 * to a row ran to three rows, most of them an icon on an empty square.
 */
const treatmentCols = (n: number) => (n > TREATMENT_MAX_COLS * 2 ? TREATMENT_MAX_COLS + 1 : TREATMENT_MAX_COLS);

/** The clinic's own photographs (scripts/build-clinic-photos.mjs). */
const CLINIC_PHOTOS = "/images/clinic/";

export type TreatmentsProps = {
  treatments: NonNullable<LandingRecord["treatments"]>;
  concernDefault: string;
  /** The tracking page of the popups: the hub's key on a hub, unset on an ad page. */
  modalPage?: string;
  hub: boolean;
};

/** "The Alleviate Way": the treatment cards. LandingBody draws it only when the list has items. */
export default function TreatmentsSection(props: TreatmentsProps) {
  const variant = useVariant("treatments");
  const ref = useSectionRef("treatments");
  switch (variant) {
    case "carousel3d":
      return <TreatmentsCarousel ref={ref} {...props} />;
    case "chips":
      return <TreatmentsChips ref={ref} {...props} />;
    default:
      return <TreatmentsCurrent ref={ref} {...props} />;
  }
}

function TreatmentsCurrent({ ref, treatments, concernDefault, modalPage, hub }: TreatmentsProps & { ref: Ref<HTMLElement> }) {
  // The site pages (the hubs) draw small grey copy darker than the landing
  // pages do: the client found it hard to read. The landing pages keep the
  // design the client approved for the ads.
  const readLight = hub ? copyLight : mutedLight;
  // The treatment cards show their photographs only when every card has one.
  // A card without one drew a grey tile with an icon in it, beside real
  // photographs. Six conditions have no photograph of their own body part for
  // most of the row, and a photograph of another body part is not an answer.
  // So a row that is short of one photograph is a row of text cards: the same
  // card without the frame, all the same height. One rule for the whole band,
  // not for each row, because the rows change with the screen width and on a
  // phone the band is one rail.
  const treatmentPhotos = treatments.items.every((t) => t.img);
  return (
    <section ref={ref} className={`reveal-section bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <SectionHead kicker="The Alleviate Way" title={treatments.title} light />
        {/* Hub pages: the therapies the doctors have not confirmed for
            promotion carry a review marker (NMC audit N30). */}
        {treatments.items.some((t) => t.unconfirmed) ? (
          <p className="mt-4">
            <Placeholder>
              {THERAPY_REVIEW}:{" "}
              {treatments.items.filter((t) => t.unconfirmed).map((t) => t.title).join(", ")}
            </Placeholder>
          </p>
        ) : null}

        {/* Five cards, and no tab strip above them. The tabs held the same
            eight treatments the cards summarise, one at a time, behind a
            click — and the summary row sat underneath saying it again.

            Wrap with fixed widths rather than a grid, as the doctors band
            does, so the short last row (3 + 2, or 2 + 2 + 1 on a tablet)
            sits centred instead of leaving a hole on the right. The width
            is the grid's own arithmetic for `treatmentCols` columns.

            Below 600px, the same sideways rail as the conditions: five
            square photos stacked ran to ~2,800px. */}
        <div
          data-stagger
          style={cols(treatmentCols(treatments.items.length))}
          className={`${headGap} flex flex-wrap justify-center gap-6 max-[900px]:gap-5 max-[600px]:-mx-6 max-[600px]:flex-nowrap max-[600px]:justify-start max-[600px]:snap-x max-[600px]:scroll-px-6 max-[600px]:snap-mandatory max-[600px]:gap-4 max-[600px]:overflow-x-auto max-[600px]:px-6 max-[600px]:[scrollbar-width:none] max-[600px]:[&::-webkit-scrollbar]:hidden`}
        >
          {treatments.items.map((t, i) => {
            const step = String(i + 1).padStart(2, "0");
            return (
            <article
              key={t.title}
              className="hover-lift group relative flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-white shadow-card-sm transition-colors hover:border-teal/45 w-[calc((100%-(var(--cols)-1)*24px)/var(--cols))] max-[900px]:w-[calc((100%-20px)/2)] max-[600px]:w-[286px] max-[600px]:shrink-0 max-[600px]:snap-start"
            >
              {/* A hairline that fills in from the left on hover. It is
                  the whole colour signal on the card, so the card itself
                  can stay white and let the photograph carry it. */}
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 z-[2] h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal to-lime transition-transform duration-500 ease-smooth group-hover:scale-x-100"
              />

              {treatmentPhotos ? (
                <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-mint via-[#eef3ee] to-cream">
                  {/* Square and contained rather than cropped: these are
                      shot 1:1 and the client wants the whole frame. */}
                  <Photo
                    src={t.img}
                    alt={t.alt ?? t.title}
                    className="h-full w-full"
                    imgClassName={`${t.cover ? "object-cover" : "object-contain"} transition-transform duration-500 group-hover:scale-[1.04]`}
                    sizes="(max-width: 600px) 286px, (max-width: 900px) 50vw, 380px"
                  />

                  {/* The step number, so five cards read as one sequence
                      rather than five unrelated tiles. */}
                  <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 font-sans text-[12.5px] font-bold text-teal shadow-card-sm backdrop-blur-[2px]">
                    {step}
                  </span>

                  {/* Over the foot of the frame rather than under it: the
                      cards are a row, and a line of type inside one body
                      and not the others pushes that card's link off the
                      line the other four sit on. */}
                  {t.note ? (
                    <span className="absolute inset-x-3 bottom-3 rounded-[9px] bg-azure-deep/85 px-[10px] py-[7px] text-center font-sans text-[11.5px] font-semibold leading-[1.3] text-white backdrop-blur-[3px]">
                      {t.note}
                    </span>
                  ) : (
                    // The Alleviate name on the clinic's own photographs,
                    // at the client's request (call notes of 19 Oct 2026).
                    // Not on a stock or a supplied frame: the name would
                    // say it was taken at the clinic.
                    t.img?.startsWith(CLINIC_PHOTOS) && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-azure-deep/80 px-[10px] py-[7px] backdrop-blur-[3px]">
                        <Image src={logoLockup} alt="" aria-hidden sizes="80px" className="block h-[11px] w-auto" />
                      </span>
                    )
                  )}

                  {/* The glyph rides the opposite corner of the photograph,
                      and costs the body no height. */}
                  <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-teal shadow-card-sm backdrop-blur-[2px]">
                    <PathIcon path={t.icon} size={17} strokeWidth={1.8} />
                  </span>
                </div>
              ) : (
                // No photograph, no tile: the glyph and the step number
                // head the card, and the card is its text.
                <div className="flex items-center justify-between px-5 pt-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-mint text-teal">
                    <PathIcon path={t.icon} size={20} strokeWidth={1.8} />
                  </span>
                  <span className="font-sans text-[12.5px] font-bold text-teal">{step}</span>
                </div>
              )}

              <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                <h3 className="font-sans text-[17px] font-bold leading-[1.35] text-azure">
                  {/* The treatment's name is the link text: these are the
                      links the hub's old layout carried to its treatment
                      pages. The button below still opens the form. */}
                  {t.href ? (
                    // Inline, so the arrow follows the last word of a
                    // title that wraps instead of standing off to the right.
                    <Link href={t.href} className="hover:text-teal">
                      {t.title}
                      <ArrowUpRight size={15} className="ml-1 inline align-[-1px] text-teal" />
                    </Link>
                  ) : (
                    t.title
                  )}
                </h3>
                <p className={`mb-5 mt-[6px] text-[14px] leading-[1.6] ${readLight}`}>{t.text}</p>

                {/* Pinned to the foot so the links sit on one line across
                    the row whatever the copy above them does. The rule
                    makes any slack above it read as padding, as on the
                    condition cards. */}
                <div className="-mx-5 mt-auto border-t border-card-border px-5 pt-4">
                  <BookingModal
                    concernDefault={concernDefault}
                    location={`treatment_${i + 1}`}
                    page={modalPage}
                    // 40px high for a thumb: 10px of padding each way,
                    // and margins that take it back, so nothing moves.
                    className="press -my-[10px] inline-flex cursor-pointer items-center gap-[6px] border-0 bg-transparent px-0 py-[10px] font-sans text-[13.5px] font-bold text-teal transition-colors hover:text-azure"
                  >
                    Discuss this treatment
                    <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-[3px]">
                      →
                    </span>
                  </BookingModal>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
