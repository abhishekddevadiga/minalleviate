"use client";

import Link from "next/link";
import type { ReactNode, Ref } from "react";
import type { LandingCondition } from "@/restructure-lp/data/landing/record";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { ArrowUpRight } from "@/restructure-lp/components/icons";
import { has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, headGap, sectionPad } from "@/restructure-lp/components/ui/tokens";
import type { ConditionsProps } from "../ConditionsSection";
import Carousel3D, { RevealCard } from "./Carousel3D";
import ChipPicker from "./ChipPicker";

type Props = ConditionsProps & { ref: Ref<HTMLElement> };

/**
 * The band around both variants. The hub-only parts of the current design
 * (the `more` links) are left out: only the two ad pages in COMPARE_PAGES
 * ever draw a variant. `overflow-x-clip`: the carousel runs to the screen
 * edges (100vw, which counts a desktop scroll bar), and the chip cards slide
 * in from the side.
 */
function Band({ ref, conditions, children }: Pick<Props, "ref" | "conditions"> & { children: ReactNode }) {
  return (
    <section ref={ref} className={`reveal-section overflow-x-clip bg-white ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <SectionHead kicker="Is this you?" title={conditions.title} intro={conditions.intro} light />
        <div className={headGap}>{children}</div>
      </div>
    </section>
  );
}

/** The symptoms, then the line under them, as the current card has them. */
function Signs({ c }: { c: LandingCondition }) {
  return (
    <>
      {has(c.signs) && (
        <ul className="mb-[10px] flex flex-col gap-[3px]">
          {c.signs.map((sign) => (
            <li key={sign} className={`flex gap-[8px] text-[15px] leading-[1.45] ${copyLight}`}>
              <span className="mt-[8px] h-[5px] w-[5px] shrink-0 rounded-full bg-teal" />
              {sign}
            </li>
          ))}
        </ul>
      )}
      <p className={has(c.signs) ? `border-t border-card-border pt-2 text-[15px] leading-[1.55] ${copyLight}` : `text-[15px] leading-[1.55] ${copyLight}`}>
        {c.desc}
      </p>
      {c.href && (
        <Link href={c.href} className="mt-3 inline-flex items-center gap-1 font-sans text-[13.5px] font-bold text-teal hover:text-azure">
          Read more
          <ArrowUpRight size={14} />
        </Link>
      )}
    </>
  );
}

/** The picture in its 720x580 box, as on the current card; `className` can let it grow past that. */
const Picture = ({ c, sizes, className = "" }: { c: LandingCondition; sizes: string; className?: string }) => (
  <Photo src={c.img} alt={c.name} label={c.name} className={`aspect-[720/580] w-full shrink-0 ${className}`} imgClassName={c.pos} sizes={sizes} />
);

const name = (c: LandingCondition) => c.name;

/** `conditions=carousel3d`: the picture and the name; a tap shows the symptoms. */
export function ConditionsCarousel({ ref, conditions }: Props) {
  return (
    <Band ref={ref} conditions={conditions}>
      <Carousel3D items={conditions.items} label={conditions.title} slideLabel={name} width="clamp(272px, 78vw, 480px)">
        {(c, active) => (
          <RevealCard
            active={active}
            label={`${c.name}: show symptoms`}
            front={
              <>
                <Picture c={c} sizes="(max-width: 600px) 80vw, 480px" />
                <span className="block px-4 py-3 font-sans text-[16.5px] font-bold leading-[1.25] text-azure min-[901px]:px-5 min-[901px]:py-4 min-[901px]:text-[19px]">{c.name}</span>
              </>
            }
            back={
              <>
                <h3 className="mb-2 font-sans text-[16.5px] font-bold leading-[1.25] text-azure">{c.name}</h3>
                <Signs c={c} />
              </>
            }
          />
        )}
      </Carousel3D>
    </Band>
  );
}

/** `conditions=chips`: the names in one row, and the card of the one picked. */
export function ConditionsChips({ ref, conditions }: Props) {
  return (
    <Band ref={ref} conditions={conditions}>
      <ChipPicker items={conditions.items} label={conditions.title} name={name}>
        {(c) => (
          // The picture takes what the text leaves: every card is as tall as
          // the tallest (ChipPicker), and a card with less text has a taller
          // picture, never an empty band. 16:10 at least on a phone, not the
          // 720x580 box: the band is about 60px shorter, and the picture grows
          // anyway. Beside the text from 700px, as tall as the card.
          <article className="flex w-full flex-col overflow-hidden rounded-[16px] border border-card-border bg-cream shadow-card-sm min-[700px]:grid min-[700px]:grid-cols-[1.15fr_1fr]">
            <Picture c={c} sizes="(max-width: 700px) 100vw, 640px" className="grow max-[699px]:aspect-[16/10] min-[700px]:aspect-auto min-[700px]:min-h-[340px] min-[901px]:min-h-[400px]" />
            <div className="px-5 pb-5 pt-4 max-[600px]:px-4 min-[700px]:self-center min-[901px]:px-10 min-[901px]:py-8 min-[901px]:[&_li]:text-[16.5px] min-[901px]:[&_p]:text-[16.5px]">
              <h3 className="mb-[6px] font-sans text-[18px] font-bold leading-[1.25] text-azure max-[600px]:text-[16.5px] min-[901px]:mb-3 min-[901px]:text-[24px]">{c.name}</h3>
              <Signs c={c} />
            </div>
          </article>
        )}
      </ChipPicker>
    </Band>
  );
}
