"use client";

import { useState, type ReactNode, type Ref } from "react";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import { CheckIcon } from "@/restructure-lp/components/icons";
import { RevealRows } from "@/restructure-lp/components/landing/Motion";
import { SectionHead } from "@/restructure-lp/components/landing/parts";
import { card, headGap, sectionPad } from "@/restructure-lp/components/ui/tokens";
import { useSectionRef, useVariant } from "./VariantContext";

/**
 * The grey of the comparison table's labels and surgery column. `mutedDark`
 * (#9fb4bb, 6.4:1 on azure-deep) passes for contrast, and the client still
 * found it faint at 14.5px. This is `bodyDark`'s grey, 9.4:1, the one the
 * page's dark-band paragraphs use.
 */
const TABLE_GREY = "text-[#c9d8dc]";

/**
 * Rows the "compare=short" table shows before "Compare all". Three keep the
 * table to about half its phone height: hospital stay, anaesthesia and
 * recovery time, the three a visitor weighs first.
 */
const SHORT_ROWS = 3;

/**
 * The table's columns at every width: label, Alleviate, surgery. `minmax(0, …)`
 * so a long word can never widen a track: the tint below is drawn on a copy
 * of this grid, and a widened track put the tick and its text outside it.
 * A phone had two columns from 27 Oct, the label a line over the answers.
 * The user asked for the three columns back on 28 Oct 2026. To keep each
 * word in its column at 360px, a phone has less padding, smaller type, and
 * labels a little wider than 0.8fr: "Anaesthesia" needs ~80px. Under 360px
 * (an iPhone SE of 2016 is 320px) the padding and the type shrink once more.
 */
const COLS =
  "grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 px-8 max-[600px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)] max-[600px]:gap-x-[10px] max-[600px]:px-3 max-[359px]:gap-x-2 max-[359px]:px-[10px]";

/** The last guard: a word too long for its column breaks, and never runs into the next one. */
const WRAP = "break-words [text-wrap:pretty]";

/** The counterpart to CheckIcon, for the surgery column of the comparison. */
function CrossIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export type CompareProps = {
  comparison: NonNullable<LandingRecord["comparison"]>;
};

/**
 * "Non-surgical care vs. surgery". LandingBody draws it only when the list has rows.
 *
 * One table, not two cards side by side. As separate cards a visitor
 * had to read "Recovery time" twice, in two places, and hold the
 * first answer in their head to compare it with the second. A shared
 * row puts the two answers on the same line, and the tick and cross
 * carry the verdict so the eye can skim the column without reading.
 */
export default function CompareSection(props: CompareProps) {
  const variant = useVariant("compare");
  const ref = useSectionRef("compare");
  switch (variant) {
    // A new variant is one case here, with `ref` on its root element.
    case "short":
      return <CompareCurrent ref={ref} short {...props} />;
    default:
      return <CompareCurrent ref={ref} {...props} />;
  }
}

const PlainRows = ({ children, className }: { children: ReactNode; as: "dl"; className: string }) => <dl className={className}>{children}</dl>;

/** `short`: the "compare=short" variant, the first SHORT_ROWS rows and a button that opens the rest in place. */
function CompareCurrent({ ref, comparison, short = false }: CompareProps & { ref: Ref<HTMLElement>; short?: boolean }) {
  const [open, setOpen] = useState(false);
  const folds = short && comparison.length > SHORT_ROWS;
  const rows = folds && !open ? comparison.slice(0, SHORT_ROWS) : comparison;
  const Rows = short ? PlainRows : RevealRows;
  return (
    <section ref={ref} className={`reveal-section bg-azure-deep ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <SectionHead kicker="Why non-surgical" title="Non-surgical care vs. surgery" />

        <div className={`${card} relative ${headGap} overflow-hidden`}>
          {/* The Alleviate column tinted top to bottom, the "recommended
              plan" of a pricing table. Drawn as one band on a copy of the
              rows' grid, so it lines up with the cells at every width. */}
          <div aria-hidden className={`pointer-events-none absolute inset-0 grid ${COLS}`}>
            <span className="col-start-2 -mx-3 bg-lime/[.06] max-[600px]:-mx-[5px]" />
          </div>

          {/* Three columns at every width. Stacking each row into
              label / tick / cross put the two answers one above the other,
              which is the comparison the single table exists to avoid —
              so phones get tighter padding instead of a stack. The type
              is 14px there and 16px on desktop, and the grey columns are
              a lighter grey: the client found the table hard to read
              (call of 13 Oct 2026).
              The headings shorten there too: "Alleviate — non-surgical"
              wrapped to three lines in a 100px column.
              0.8fr for the labels: the shortest text had the widest
              column, and a ~300px gap in every row. */}
          <div className={`relative grid items-end border-b border-white/[.12] py-6 max-[600px]:py-4 ${COLS}`}>
            <div />
            <div className="font-sans text-[16.5px] font-bold text-lime max-[600px]:text-[15px]">
              <span className="max-[600px]:hidden">Alleviate — non-surgical</span>
              <span className="hidden max-[600px]:inline">Alleviate</span>
            </div>
            <div className={`font-sans text-[16.5px] font-bold ${TABLE_GREY} max-[600px]:text-[15px]`}>
              <span className="max-[600px]:hidden">Traditional surgery</span>
              <span className="hidden max-[600px]:inline">Surgery</span>
            </div>
          </div>

          {/* Rows arrive one by one, leading the eye down the comparison.
              Not in the short table: its third row was still fading in when
              a reader reached it, a faint row under "Compare all" (live QA
              of 27 Oct 2026). Three rows need no lead. */}
          <Rows as="dl" className="relative">
            {rows.map((r, i) => (
              <div
                key={r.label}
                style={{ transitionDelay: `${i * 140}ms` }}
                className={`grid items-start border-b border-white/[.08] py-[15px] last:border-0 max-[600px]:py-3 ${COLS}`}
              >
                <dt className={`text-[16px] font-semibold ${TABLE_GREY} ${WRAP} max-[600px]:text-[14px] max-[600px]:leading-[1.4] max-[359px]:text-[13px]`}>{r.label}</dt>
                {/* The text is a span of its own with min-w-0: as bare text
                    in the flex box, a long word would push out of the cell. */}
                <dd className="flex items-start gap-[10px] font-sans text-[16px] font-bold text-white max-[600px]:gap-[6px] max-[600px]:text-[14px] max-[600px]:leading-[1.4] max-[359px]:text-[13px]">
                  <span className="mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-lime text-azure-deep max-[600px]:h-4 max-[600px]:w-4">
                    <CheckIcon size={11} />
                  </span>
                  {/* The column names are drawn once above the rows, so a
                      screen reader hears each answer's column here. */}
                  <span className={`min-w-0 ${WRAP}`}>
                    <span className="sr-only">Alleviate: </span>
                    {r.nonSurgical}
                  </span>
                </dd>
                <dd className={`flex items-start gap-[10px] text-[16px] ${TABLE_GREY} max-[600px]:gap-[6px] max-[600px]:text-[14px] max-[600px]:leading-[1.4] max-[359px]:text-[13px]`}>
                  <span className="mt-[2px] shrink-0 text-[#e8a08d]">
                    <CrossIcon size={14} />
                  </span>
                  {/* Under 360px "anaesthetic" is too long for this column, so it takes a hyphen. */}
                  <span className={`min-w-0 ${WRAP} max-[359px]:hyphens-auto`}>
                    <span className="sr-only">Surgery: </span>
                    {r.surgery}
                  </span>
                </dd>
              </div>
            ))}
          </Rows>

          {folds && (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="relative flex w-full items-center justify-center gap-2 border-t border-white/[.12] px-4 py-[14px] font-sans text-[15px] font-bold text-lime hover:bg-white/[.04]"
            >
              {open ? "Show fewer" : `Compare all ${comparison.length}`}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`}>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>

        {/* The table's caveat, as a note a visitor cannot miss: the client
            found it lost in grey under the table (call of 13 Oct 2026).
            The table compares two kinds of care, and this line is what
            keeps it from reading as a promise. Gold label, white text. */}
        <p className="mt-6 flex items-start gap-3 rounded-[12px] border border-lime/40 bg-white/[.06] px-5 py-4 text-[15.5px] leading-[1.6] text-white max-[600px]:text-[15px]">
          <span className="shrink-0 font-sans font-bold uppercase tracking-[1.4px] text-lime">Note</span>
          <span>
            Suitability depends on your diagnosis. Your specialist will advise the safest effective option for you.
          </span>
        </p>
      </div>
    </section>
  );
}
