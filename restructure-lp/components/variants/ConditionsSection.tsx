"use client";

import Link from "next/link";
import type { ElementType, Ref } from "react";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { ArrowUpRight } from "@/restructure-lp/components/icons";
import { cols, has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, headGap, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import { useSectionRef, useVariant } from "./VariantContext";
import { ConditionsCarousel, ConditionsChips } from "./cards/Conditions";

/** The most condition cards one desktop row holds. */
const CONDITION_MAX_COLS = 3;
/**
 * Three condition cards to a row, except four cards, which take one row of
 * four. As 3 + 1 the fourth sat alone under the others. Five or more wrap in
 * threes and the short last row is centred.
 */
const conditionCols = (n: number) => (n === CONDITION_MAX_COLS + 1 ? n : CONDITION_MAX_COLS);

export type ConditionsProps = {
  conditions: NonNullable<LandingRecord["conditions"]>;
  hub: boolean;
};

/** "Is this you?": the condition cards. LandingBody draws it only when the list has items. */
export default function ConditionsSection(props: ConditionsProps) {
  const variant = useVariant("conditions");
  const ref = useSectionRef("conditions");
  switch (variant) {
    case "carousel3d":
      return <ConditionsCarousel ref={ref} {...props} />;
    case "chips":
      return <ConditionsChips ref={ref} {...props} />;
    default:
      return <ConditionsCurrent ref={ref} {...props} />;
  }
}

function ConditionsCurrent({ ref, conditions, hub }: ConditionsProps & { ref: Ref<HTMLElement> }) {
  // The site pages (the hubs) draw small grey copy darker than the landing
  // pages do: the client found it hard to read. The landing pages keep the
  // design the client approved for the ads.
  const readLight = hub ? copyLight : mutedLight;
  return (
    <section ref={ref} className={`reveal-section bg-white ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <SectionHead
          kicker="Is this you?"
          title={conditions.title}
          intro={conditions.intro}
          light
        />
        {/* Tiles rather than tabs. A visitor arriving on "is this you?"
            is scanning for their own condition, and a tab strip shows one
            at a time — they have to click through to find out whether
            theirs is here at all.

            Below 600px the six become a sideways rail. Stacked, six cards
            carrying a 190px illustration each ran to about 2,400px for
            one section, and a visitor whose condition is the sixth had to
            scroll past five to find it.

            Wrap with fixed widths rather than a grid, as the treatments
            and the doctors do: a record can carry five or fourteen
            conditions, and a grid left the short last row hard against
            the left edge. The width is the grid's own arithmetic, so six
            cards sit exactly where the grid put them. */}
        {/* On a landing page the cards are not links, so on a phone the
            rail has nothing to focus. The rail takes the focus itself, so
            a keyboard user can scroll it (axe scrollable-region-focusable,
            review V08). On a hub every card is a link. */}
        <div
          data-stagger
          {...(!hub && { tabIndex: 0, role: "region", "aria-label": conditions.title })}
          style={cols(conditionCols(conditions.items.length))}
          className={`${headGap} flex flex-wrap justify-center gap-6 max-[600px]:-mx-6 max-[600px]:flex-nowrap max-[600px]:justify-start max-[600px]:snap-x max-[600px]:scroll-px-6 max-[600px]:snap-mandatory max-[600px]:gap-4 max-[600px]:overflow-x-auto max-[600px]:px-6 max-[600px]:[scrollbar-width:none] max-[600px]:[&::-webkit-scrollbar]:hidden`}
        >
          {/* Cream fill on a white band: `cardLight` is white, and a white
              card on a white band is a shadow with no card inside it. */}
          {conditions.items.map((c) => {
            // On a hub page a card is the link to its condition's own
            // page, where one exists. A card with no page stays a card.
            const Card: ElementType = c.href ? Link : "article";
            return (
            <Card
              key={c.name}
              {...(c.href ? { href: c.href } : {})}
              className={`hover-lift flex w-[calc((100%-(var(--cols)-1)*24px)/var(--cols))] flex-col overflow-hidden rounded-[16px] border border-card-border bg-cream shadow-card-sm max-[900px]:w-[calc((100%-24px)/2)] max-[600px]:w-[286px] max-[600px]:shrink-0 max-[600px]:snap-start ${
                c.href ? "group transition-colors hover:border-teal/45" : ""
              }`}
            >
              {/* The whole picture, with no title over it: the pain point
                  (a wrist, a lower spine) often sits at the foot of the
                  frame, where a title on a scrim hid it (23 Oct 2026). The
                  box has the 720x580 shape of most of these pictures, so
                  they show uncut. `sizes` is the drawn width after the
                  cover scale. */}
              <Photo
                src={c.img}
                alt={c.name}
                label={c.name}
                className="aspect-[720/580] w-full"
                imgClassName={c.pos}
                sizes="(max-width: 600px) 572px, 540px"
              />
              <div className="flex flex-1 flex-col px-5 pb-4 pt-[14px] max-[600px]:px-4 max-[600px]:pb-[14px] max-[600px]:pt-3">
                <h3 className="mb-[6px] font-sans text-[18px] font-bold leading-[1.25] text-azure max-[600px]:text-[16.5px]">
                  {c.name}
                </h3>
                {/* The symptoms, not the definition, carry this section:
                    someone scanning it is matching their own shoulder
                    against a list. The definition follows under a rule.
                    Both are `copyLight` at 15px: the client could not read
                    this card at 13-14px in `text-muted`. */}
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

                {/* `mt-auto`: the grid equalises the cards, so a condition whose
                    symptoms wrap to four lines left its rule sitting above
                    its neighbours'. Pushed to the foot, the rules line up
                    across a row. */}
                {/* With no symptoms above it the line is the card's whole
                    body: no rule to part it from nothing, and a size up. */}
                <p
                  className={
                    has(c.signs)
                      ? `mt-auto border-t border-card-border pt-2 text-[15px] leading-[1.55] ${copyLight}`
                      : `text-[16px] leading-[1.55] ${copyLight} max-[600px]:text-[15px]`
                  }
                >
                  {c.desc}
                </p>
                {/* Pinned to the foot, so the links of a row sit on one line. */}
                {c.href && (
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 font-sans text-[13.5px] font-bold text-teal group-hover:text-azure">
                    Read more
                    <ArrowUpRight size={14} />
                  </span>
                )}
              </div>
            </Card>
            );
          })}
        </div>

        {/* The inner pages no card above links to. Kept as plain links
            so every inner page is one click from its hub. */}
        {has(conditions.more) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <span className={`text-[14px] font-semibold ${readLight} max-[600px]:basis-full max-[600px]:text-center`}>
              More conditions we treat:
            </span>
            {conditions.more.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="inline-flex items-center gap-1 rounded-full border border-teal/45 bg-white px-4 py-[8px] font-sans text-[14px] font-bold text-azure hover:border-teal"
              >
                {c.name}
                <ArrowUpRight size={14} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
