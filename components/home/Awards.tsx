"use client";

import { useState } from "react";
import Image from "next/image";
import { awards } from "@/data/awards";
import { useModalDialog } from "@/components/ui/useModalDialog";
import { h2Light, sectionPad } from "@/components/landing-v2/tokens";

/**
 * Awards strip — a visual credibility band of the real award/ceremony photos.
 * Reads data/awards.ts. Rendered on the homepage and on every condition/landing
 * page. No outbound link by design; an award with a `youtube` clip plays it in
 * an on-site modal (youtube-nocookie) so landing pages stay self-contained.
 *
 * `mobileRail` turns the grid into a sideways rail below 900px. Five awards
 * stacked one per screen is most of a phone scroll spent on a band that is
 * supporting evidence, not the reason anyone is on the page. Opt-in, so the
 * condition pages keep the stack they have today.
 *
 * `landingV2` fits the band to /lp-shoulder-v2/: the heading takes that page's
 * serif h2 and is balanced so "care" does not sit alone on line two, and the
 * short last row of the desktop grid (3 + 2) is centred rather than left with
 * an empty slot, and the band takes that page's padding and heading gap.
 * Opt-in for the same reason.
 *
 * `compact` is the home page's version: one row of five small cards, a rail on
 * a phone, and a short band. The home page already names the awarding bodies
 * in the "As featured in" band under the hero, so a second full-height band of
 * the same awards was a repeat. Small, it is a reference and not a section.
 */
export default function Awards({
  mobileRail = false,
  landingV2 = false,
  compact = false,
}: {
  mobileRail?: boolean;
  landingV2?: boolean;
  compact?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);

  const dialog = useModalDialog<HTMLDivElement>(!!active, () => setActive(null));

  return (
    <section
      id="awards"
      className={`reveal-section bg-white ${landingV2 || compact ? sectionPad : "py-[88px] max-[600px]:py-[58px]"}`}
    >
      <div className="mx-auto max-w-content px-6">
        {/* That page's heading gap: 40px, 32px on a phone. */}
        <div className={`${landingV2 ? "mb-10 max-[600px]:mb-8" : compact ? "mb-7" : "mb-11"} max-w-[560px]`}>
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            Awards &amp; Recognition
          </div>
          <h2
            className={
              landingV2
                ? `${h2Light} text-balance`
                : compact
                  ? "mt-2 text-[26px] font-extrabold tracking-[-.5px] text-azure max-[600px]:text-[23px]"
                  : "mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]"
            }
          >
            Recognised for excellence in pain care
          </h2>
        </div>

        <div
          data-stagger
          className={`grid ${compact ? "grid-cols-5 gap-4" : "grid-cols-3 gap-6"} ${
            mobileRail || compact
              ? // The rail bleeds to both edges so a card can sit half off
                // screen, which is what says "there is more this way".
                "max-[900px]:-mx-6 max-[900px]:flex max-[900px]:snap-x max-[900px]:snap-mandatory max-[900px]:overflow-x-auto max-[900px]:px-6 max-[900px]:[scrollbar-width:none] max-[900px]:[&::-webkit-scrollbar]:hidden"
              : "max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
          } ${
            // A flex row of three-column-wide cards, so the last row can centre.
            landingV2 ? "min-[901px]:flex min-[901px]:flex-wrap min-[901px]:justify-center" : ""
          }`}
        >
          {awards.map((a) => (
            <div
              key={a.title}
              className={`overflow-hidden rounded-[16px] border border-card-border bg-cream ${
                compact
                  ? "max-[900px]:w-[210px] max-[900px]:shrink-0 max-[900px]:snap-start"
                  : mobileRail
                    ? "max-[900px]:w-[290px] max-[900px]:shrink-0 max-[900px]:snap-start"
                    : ""
              } ${landingV2 ? "min-[901px]:w-[calc((100%-48px)/3)]" : ""}`}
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
                    alt={`${a.title} - Alleviate Pain Clinic`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/15">
                    <span
                      className={`flex items-center justify-center rounded-full bg-white/95 pl-[3px] text-azure shadow-lg transition-transform duration-200 group-hover:scale-110 ${
                        compact ? "h-10 w-10" : "h-[54px] w-[54px]"
                      }`}
                    >
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                </button>
              ) : (
                <div className="relative aspect-[16/10] bg-white">
                  {a.img ? (
                    <Image
                      src={a.img}
                      alt={`${a.title} - Alleviate Pain Clinic`}
                      fill
                      // Cover, so the photo fills the card. Contain left white
                      // strips: the posters run 1.37:1 to 1.68:1 and the box is
                      // 1.6:1. Held to the top, where the title of each poster is.
                      className="object-cover object-top"
                      sizes={compact ? "(max-width:900px) 210px, 20vw" : "(max-width:600px) 100vw, (max-width:900px) 50vw, 33vw"}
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
              <div className={compact ? "p-[14px]" : "p-5"}>
                <div className={`font-bold text-teal ${compact ? "text-[12px]" : "text-[13px]"}`}>{a.year ?? "Recognition"}</div>
                <h3 className={`mt-1 font-bold leading-[1.3] text-azure ${compact ? "text-[14px]" : "text-[16.5px]"}`}>{a.title}</h3>
                {a.org && <p className={`mt-1 text-muted ${compact ? "text-[12.5px]" : "text-[13.5px]"}`}>{a.org}</p>}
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
