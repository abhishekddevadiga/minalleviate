"use client";

import { useState } from "react";
import Image from "next/image";
import { awards } from "@/restructure-lp/data/awards";
import { useModalDialog } from "@/restructure-lp/components/ui/useModalDialog";
import { h2Light, sectionPad } from "@/restructure-lp/components/ui/tokens";
import Placeholder from "@/restructure-lp/components/ui/Placeholder";

/**
 * Awards strip — a visual credibility band of the real award/ceremony photos.
 * Reads data/awards.ts. Rendered on the homepage and on every condition/landing
 * page. No outbound link by design; an award with a `youtube` clip plays it in
 * an on-site modal (youtube-nocookie) so landing pages stay self-contained.
 *
 * Below 900px the cards are a sideways rail. Five awards stacked one per
 * screen is most of a phone scroll spent on a band that is supporting
 * evidence, not the reason anyone is on the page.
 *
 * `landing` fits the band to /lp-shoulder-v2/: the heading takes that page's
 * serif h2 and is balanced so "care" does not sit alone on line two, and the
 * band takes that page's padding and heading gap. Opt-in for the same reason.
 *
 * On a desktop the short last row of the grid (3 + 2) is centred rather than
 * left with an empty slot, on every page.
 *
 * Every page draws the same full-size cards.
 *
 * NMC pass: the "Featured in" logo row is gone (NMC 8.1(ix): it implied an
 * endorsement by the three brands). Each card carries a Placeholder because no
 * award has its awarding body, full date and criteria on file yet.
 */
export default function Awards({
  landing = false,
}: {
  landing?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);

  const dialog = useModalDialog<HTMLDivElement>(!!active, () => setActive(null));

  return (
    <section
      id="awards"
      className={`reveal-section bg-white ${landing ? sectionPad : "py-[88px] max-[600px]:py-[58px]"}`}
    >
      <div className="mx-auto max-w-content px-6">
        {/* That page's heading gap: 40px, 32px on a phone. */}
        <div className={`${landing ? "mb-10 max-[600px]:mb-8" : "mb-11"} flex flex-wrap items-end justify-between gap-x-10 gap-y-5`}>
          <div className="max-w-[560px]">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            Awards &amp; Recognition
          </div>
          <h2
            className={
              landing
                ? `${h2Light} text-balance`
                : "mt-3 text-balance text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]"
            }
          >
            Awards received by the clinic
          </h2>
          </div>
        </div>

        <div
          data-stagger
          // The rail bleeds to both edges so a card can sit half off screen,
          // which is what says "there is more this way".
          className="flex gap-6 min-[901px]:flex-wrap min-[901px]:justify-center max-[900px]:-mx-6 max-[900px]:snap-x max-[900px]:snap-mandatory max-[900px]:overflow-x-auto max-[900px]:px-6 max-[900px]:[scrollbar-width:none] max-[900px]:[&::-webkit-scrollbar]:hidden"
        >
          {awards.map((a) => (
            <div
              key={a.title}
              // A flex row of three-column-wide cards, so the last row can centre.
              className="overflow-hidden rounded-[16px] border border-card-border bg-cream min-[901px]:w-[calc((100%-48px)/3)] max-[900px]:w-[290px] max-[900px]:shrink-0 max-[900px]:snap-start"
            >
              {a.youtube ? (
                <button
                  type="button"
                  onClick={() => setActive(a.youtube!)}
                  aria-label={`Play: ${a.title}`}
                  className="group relative block aspect-[16/10] w-full cursor-pointer border-0 bg-azure p-0"
                >
                  {/* maxresdefault, not hqdefault: hqdefault is 4:3 with black
                      bars above and below the 16:9 frame, and the card showed
                      them. Not every video has a maxres frame. Check a new id. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://img.youtube.com/vi/${a.youtube}/maxresdefault.jpg`}
                    // The button already carries the name ("Play: ..."), so the
                    // thumbnail adds no words.
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/15">
                    <span
                      className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/95 pl-[3px] text-azure shadow-lg transition-transform duration-200 group-hover:scale-110"
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                </button>
              ) : (
                <div className={`relative aspect-[16/10] ${a.document ? "bg-cream" : "bg-white"}`}>
                  {a.img ? (
                    <Image
                      src={a.img}
                      alt={a.imgAlt ?? a.title}
                      fill
                      // A photo fills the frame. Contained, it floated in white
                      // bands. A poster (`document`) shows whole on a cream
                      // mat: its words are the point.
                      // `object-top`, as on the /lp/ pages: the faces are in the
                      // top half of the photographs.
                      className={a.document ? "object-contain p-[6px]" : "object-cover object-top"}
                      sizes="(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-azure">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M6 4h12v4a6 6 0 0 1-12 0V4z" />
                        <path d="M6 6H4a2 2 0 0 0 0 4h2M18 6h2a2 2 0 0 1 0 4h-2M9 20h6M12 14v6" />
                      </svg>
                    </div>
                  )}
                </div>
              )}
              <div className="p-5">
                <div className="text-[13px] font-bold text-teal">{a.year ?? "Recognition"}</div>
                <h3 className="mt-1 text-[16.5px] font-bold leading-[1.3] text-azure">{a.title}</h3>
                {a.org && <p className="mt-1 text-[13.5px] text-muted">{a.org}</p>}
                <p className="mt-2 text-[13px] leading-[1.5]">
                  <Placeholder label="Awarding body, date and criteria" />
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {active && (
        <div
          ref={dialog}
          tabIndex={-1}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-5 py-8 outline-none backdrop-blur-[2px]"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Award ceremony video"
        >
          <div className="relative w-full max-w-[900px]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close video"
              className="absolute -right-2 -top-11 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white transition-colors hover:bg-white/30"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div className="relative w-full overflow-hidden rounded-[14px] bg-black pt-[56.25%] shadow-hero">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${active}?autoplay=1&rel=0`}
                title="Award ceremony video"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
