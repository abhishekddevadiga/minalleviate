"use client";

import type { Ref } from "react";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import { PathIcon } from "@/restructure-lp/components/icons";
import { cols, GRID_COLS_VAR } from "@/restructure-lp/components/landing/parts";
import { btnPrimary, h2Light, headGap, sectionPad } from "@/restructure-lp/components/ui/tokens";
import { useSectionRef, useVariant } from "./VariantContext";

/** The most warning cards one desktop row holds before the type gets cramped. */
const WARNING_MAX_COLS = 5;
/**
 * Up to five warnings sit on one row. More than that split into equal rows —
 * eight as 4 + 4, nine as 5 + 4 — so no row is left with one orphan card.
 */
const warningCols = (n: number) => Math.ceil(n / Math.ceil(n / WARNING_MAX_COLS));

/**
 * Text colour of the "Warning signs" label: a shade darker than `alert`
 * (#b0472f). On its pill, clay at 10% over the clay tint, `alert` itself is
 * 4.28:1 and small text needs 4.5:1. This is 4.84:1.
 */
const WARNING_LABEL_TEXT = "text-[#a3412b]";

/**
 * Highlighter-pen mark on one word of a light heading, as on the condition
 * pages. Lime as *text* is unreadable on white, so on light bands the accent
 * goes behind the word rather than into it.
 *
 * `mark` is a parameter because the red-flag band is not one of those light
 * bands: a lime highlighter on a clay tint is a spring green sitting in the
 * middle of a warning, and it pulled the eye away from the warning.
 */
function highlightWord(text: string, words: string[], mark = "bg-lime text-azure") {
  // Chronic pain's heading says "Specialist" where the rest say "Doctor".
  const word = words.find((w) => text.includes(w));
  if (!word) return text;
  const i = text.indexOf(word);
  return (
    <>
      {text.slice(0, i)}
      <mark className={`rounded-[6px] px-[7px] ${mark}`}>{word}</mark>
      {text.slice(i + word.length)}
    </>
  );
}

export type WarningsProps = {
  warnings: NonNullable<LandingRecord["warnings"]>;
  concernDefault: string;
  /** The tracking page of the popup: the hub's key on a hub, unset on an ad page. */
  modalPage?: string;
};

/**
 * "When to see a doctor": the red flags. LandingBody draws it only when the list has items.
 *
 * One row, and unmistakably a warning: the band carries the clay
 * alert tint rather than sitting on plain white, and the cards take
 * the clay rule and glyph the site reserves for red flags. Five in a
 * row means no orphan card on the second line, which is what the
 * four-up grid left.
 */
export default function WarningsSection(props: WarningsProps) {
  const variant = useVariant("warnings");
  const ref = useSectionRef("warnings");
  switch (variant) {
    // A new variant is one case here, with `ref` on its root element.
    case "grid":
      return <WarningsCurrent ref={ref} grid {...props} />;
    default:
      return <WarningsCurrent ref={ref} {...props} />;
  }
}

/**
 * `grid`: the "warnings=grid" variant. Two tiles a row on a phone, not one card
 * a row (725px), the glyph above the text so a half-width tile keeps its
 * text on a readable line. An odd last tile takes the whole row. Every
 * warning keeps its full text. Above 600px it is the current row.
 */
function WarningsCurrent({ ref, warnings, concernDefault, modalPage, grid = false }: WarningsProps & { ref: Ref<HTMLElement>; grid?: boolean }) {
  return (
    <section ref={ref} className={`reveal-section bg-alert-tint ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <div className="mx-auto max-w-[820px] text-center">
          <div className={`inline-flex items-center gap-[9px] rounded-full bg-alert/10 px-[14px] py-[6px] font-sans text-[12.5px] font-bold uppercase tracking-[2px] ${WARNING_LABEL_TEXT}`}>
            <span className="h-[7px] w-[7px] rounded-full bg-alert" />
            Warning signs
          </div>
          <h2 className={`${h2Light} text-azure`}>
            {/* Clay text, not a filled block: the block was the heaviest thing on
                the line and pulled the eye left of the centred pill. */}
            {highlightWord(warnings.title, ["Doctor", "Specialist"], "bg-transparent !px-0 text-alert")}
          </h2>
        </div>
        <div
          data-stagger
          style={cols(warningCols(warnings.items.length))}
          className={`${headGap} grid ${GRID_COLS_VAR} gap-4 max-[900px]:grid-cols-2 ${grid ? "max-[600px]:gap-[10px]" : "max-[600px]:grid-cols-1"}`}
        >
          {warnings.items.map((w, i) => (
            <div
              key={i}
              className={
                grid
                  ? "hover-lift group relative flex items-start gap-[14px] overflow-hidden rounded-[14px] border border-alert/20 bg-white px-4 py-[18px] shadow-card-sm max-[900px]:[&:last-child:nth-child(odd)]:col-span-2 max-[600px]:flex-col max-[600px]:gap-[10px] max-[600px]:px-[14px] max-[600px]:pb-[14px] max-[600px]:pt-4"
                  : "hover-lift group relative flex items-start gap-[14px] overflow-hidden rounded-[14px] border border-alert/20 bg-white px-4 py-[18px] shadow-card-sm"
              }
            >
              {/* The rule across the top rather than down the side: five
                  cards in a row, and a side rule on each read as a stack
                  of bars. */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-alert" />
              {/* Solid clay, not a tint. At 12% the glyph was the faintest
                  thing on a band whose whole job is to be noticed.
                  Beside the text rather than above it: stacked, each card
                  was a 44px tile, a gap and two short lines, which is a
                  lot of height for one sentence. */}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-alert text-white shadow-[0_5px_14px_rgba(176,71,47,.26)]">
                <PathIcon path={w.icon} size={19} strokeWidth={1.9} />
              </div>
              <div>
                {w.urgent && (
                  <div className="mb-[3px] font-sans text-[11px] font-bold uppercase tracking-[1.4px] text-alert">
                    Seek emergency care
                  </div>
                )}
                <p className="text-[14px] font-semibold leading-[1.45] text-[#37474f]">{w.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* An underlined phrase inside a sentence, at 14.5px, was the
            one ask on the page that did not look like one — and it closes
            the section a visitor reads when they are most likely to act. */}
        <div className="mt-8 text-center">
          {/* Not "don't wait for it to settle": fear-based wording, NMC
              clause 8.1(i). The client asked for this line on the call of
              13 Oct 2026. It sends the visitor to a doctor, any doctor. */}
          <p className="font-sans text-[16px] font-bold text-azure">
            If you notice any of these, consult a doctor immediately.
          </p>
          <BookingModal
            concernDefault={concernDefault}
            location="warning_signs"
            page={modalPage}
            className={`${btnPrimary} mt-[18px] max-[600px]:w-full`}
          >
            Book a Consultation →
          </BookingModal>
        </div>
      </div>
    </section>
  );
}
