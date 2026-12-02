"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode, Ref } from "react";
import logoLockup from "@/public/images/brand/logo-lockup.png";
import type { LandingTreatment } from "@/restructure-lp/data/landing/record";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { ArrowUpRight, PathIcon } from "@/restructure-lp/components/icons";
import { SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, headGap, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import type { TreatmentsProps } from "../TreatmentsSection";
import Carousel3D, { RevealCard, focusRing } from "./Carousel3D";
import ChipPicker from "./ChipPicker";

/** The clinic's own photographs (scripts/build-clinic-photos.mjs). */
const CLINIC_PHOTOS = "/images/clinic/";

type Props = TreatmentsProps & { ref: Ref<HTMLElement> };

/**
 * The band around both variants. The hub-only review marker of the current
 * design is left out: only the two ad pages in COMPARE_PAGES draw a variant.
 * `overflow-x-clip`: the carousel runs to the screen edges (100vw, which
 * counts a desktop scroll bar), and the chip cards slide in from the side.
 */
function Band({ ref, treatments, children }: Pick<Props, "ref" | "treatments"> & { children: ReactNode }) {
  return (
    <section ref={ref} className={`reveal-section overflow-x-clip bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <SectionHead kicker="The Alleviate Way" title={treatments.title} light />
        <div className={headGap}>{children}</div>
      </div>
    </section>
  );
}

const stepOf = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The photograph with its step number, glyph and note or clinic name, as the
 * current card draws it. `box` sets the frame. The photograph always fills
 * it (cover): a contained square in a wider frame left an empty band each
 * side, which the user flagged in round 1.
 */
function TreatmentPhoto({ t, i, box, sizes }: { t: LandingTreatment; i: number; box: string; sizes: string }) {
  return (
    <span className={`relative block w-full overflow-hidden bg-gradient-to-br from-mint via-[#eef3ee] to-cream ${box}`}>
      {/* Placed, not sized by h-full: the frame can be a flex item grown past
          its aspect ratio, and a percentage height of that is not safe. */}
      <Photo src={t.img} alt={t.alt ?? t.title} style={{ position: "absolute", inset: 0 }} sizes={sizes} />
      <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 font-sans text-[12.5px] font-bold text-teal shadow-card-sm">
        {stepOf(i)}
      </span>
      {t.note ? (
        <span className="absolute inset-x-3 bottom-3 rounded-[9px] bg-azure-deep/85 px-[10px] py-[7px] text-center font-sans text-[11.5px] font-semibold leading-[1.3] text-white">
          {t.note}
        </span>
      ) : (
        t.img?.startsWith(CLINIC_PHOTOS) && (
          <span className="absolute bottom-3 left-3 rounded-full bg-azure-deep/80 px-[10px] py-[7px]">
            <Image src={logoLockup} alt="" aria-hidden sizes="80px" className="block h-[11px] w-auto" />
          </span>
        )
      )}
    </span>
  );
}

/** No photograph for every card: the glyph and the step head the card, as on the current text cards. */
function TreatmentGlyph({ t, i }: { t: LandingTreatment; i: number }) {
  return (
    <span className="flex items-center justify-between px-5 pt-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-mint text-teal">
        <PathIcon path={t.icon} size={20} strokeWidth={1.8} />
      </span>
      <span className="font-sans text-[12.5px] font-bold text-teal">{stepOf(i)}</span>
    </span>
  );
}

const Title = ({ t }: { t: LandingTreatment }) =>
  t.href ? (
    <Link href={t.href} className="hover:text-teal">
      {t.title}
      <ArrowUpRight size={15} className="ml-1 inline align-[-1px] text-teal" />
    </Link>
  ) : (
    t.title
  );

/** "Discuss this treatment": the same popup, location and page as the current card. */
function Discuss({ i, concernDefault, modalPage }: { i: number } & Pick<Props, "concernDefault" | "modalPage">) {
  return (
    <BookingModal
      concernDefault={concernDefault}
      location={`treatment_${i + 1}`}
      page={modalPage}
      className={`press inline-flex min-h-[44px] cursor-pointer items-center gap-[6px] border-0 bg-transparent px-0 font-sans text-[13.5px] font-bold text-teal transition-colors hover:text-azure ${focusRing}`}
    >
      Discuss this treatment
      <span aria-hidden>→</span>
    </BookingModal>
  );
}

// The photographs show only when every card has one (see TreatmentsCurrent).
const allPhotos = (items: LandingTreatment[]) => items.every((t) => t.img);
const title = (t: LandingTreatment) => t.title;

/**
 * `treatments=carousel3d`: the photograph and the name; a tap shows the text.
 * The booking link sits under the card, not on its back, so it shows without
 * the tap.
 */
export function TreatmentsCarousel({ ref, treatments, concernDefault, modalPage, hub }: Props) {
  const readLight = hub ? copyLight : mutedLight;
  const photos = allPhotos(treatments.items);
  return (
    <Band ref={ref} treatments={treatments}>
      <Carousel3D items={treatments.items} label={treatments.title} slideLabel={title} width="clamp(272px, 78vw, 460px)">
        {(t, active) => {
          const i = treatments.items.indexOf(t);
          return (
            <div className="flex h-full flex-col">
              <div className="flex-1">
                <RevealCard
                  active={active}
                  label={`${t.title}: show details`}
                  front={
                    <>
                      {/* 4:3 on a desktop: a square at this width was taller than the screen left for it. */}
                      {photos ? <TreatmentPhoto t={t} i={i} box="aspect-square min-[901px]:aspect-[4/3]" sizes="(max-width: 600px) 80vw, 460px" /> : <TreatmentGlyph t={t} i={i} />}
                      <span className="block px-5 py-3 font-sans text-[17px] font-bold leading-[1.35] text-azure min-[901px]:py-4 min-[901px]:text-[19px]">{t.title}</span>
                    </>
                  }
                  back={
                    <div className="my-auto">
                      <h3 className="font-sans text-[17px] font-bold leading-[1.35] text-azure">
                        <Title t={t} />
                      </h3>
                      <p className={`mt-[6px] text-[14px] leading-[1.6] ${readLight}`}>{t.text}</p>
                    </div>
                  }
                />
              </div>
              <div className={`mt-1 text-center transition-opacity ${active ? "" : "invisible"}`}>
                <Discuss i={i} concernDefault={concernDefault} modalPage={modalPage} />
              </div>
            </div>
          );
        }}
      </Carousel3D>
    </Band>
  );
}

/** `treatments=chips`: the names in one row, and the card of the one picked. */
export function TreatmentsChips({ ref, treatments, concernDefault, modalPage, hub }: Props) {
  const readLight = hub ? copyLight : mutedLight;
  const photos = allPhotos(treatments.items);
  return (
    <Band ref={ref} treatments={treatments}>
      <ChipPicker items={treatments.items} label={treatments.title} name={title}>
        {(t, i) => (
          // The photograph takes what the text leaves: every card is as tall
          // as the tallest (ChipPicker), and a card with less text has a
          // taller photograph, never an empty band. Beside the text from
          // 700px, as tall as the card.
          <article
            className={`flex w-full flex-col overflow-hidden rounded-[18px] border border-card-border bg-white shadow-card-sm ${
              // Without photographs, one column of text: a glyph alone in a
              // half of the card was the empty band.
              photos ? "min-[700px]:grid min-[700px]:grid-cols-[1.15fr_1fr]" : "mx-auto max-w-[760px]"
            }`}
          >
            {/* 16:10 at least on a phone, not the square: the card is about
                130px shorter. */}
            {photos ? (
              <TreatmentPhoto t={t} i={i} box="aspect-[16/10] grow min-[700px]:aspect-auto min-[700px]:min-h-[340px] min-[901px]:min-h-[420px]" sizes="(max-width: 700px) 100vw, 640px" />
            ) : (
              <TreatmentGlyph t={t} i={i} />
            )}
            <div className="flex flex-col px-5 pb-3 pt-4 min-[700px]:justify-center min-[700px]:px-7 min-[901px]:px-10 min-[901px]:py-8">
              <h3 className="font-sans text-[17px] font-bold leading-[1.35] text-azure min-[901px]:text-[24px]">
                <Title t={t} />
              </h3>
              <p className={`mb-2 mt-[6px] text-[14px] leading-[1.6] min-[901px]:mt-3 min-[901px]:text-[16.5px] ${readLight}`}>{t.text}</p>
              <div className="-mx-5 mt-auto border-t border-card-border px-5 pt-1 min-[700px]:mx-0 min-[700px]:mt-2 min-[700px]:px-0">
                <Discuss i={i} concernDefault={concernDefault} modalPage={modalPage} />
              </div>
            </div>
          </article>
        )}
      </ChipPicker>
    </Band>
  );
}
