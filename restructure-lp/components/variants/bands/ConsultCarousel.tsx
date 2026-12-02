"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { CheckIcon } from "@/restructure-lp/components/icons";
import { ProgressFill, useAutoplay } from "./useAutoplay";

/** Gap between two slides, px. Part of each slide's offset, so one constant. */
const GAP_PX = 12;
/** A drag this far, px, is a swipe to the next or the previous slide. */
const SWIPE_PX = 40;
/** A move this far, px, decides whether a touch is a swipe or a scroll of the page. */
const DECIDE_PX = 8;

type Include = { text: string; img: string; alt: string };

/**
 * The phone's "The consultation includes" (LP-VARIANTS-PLAN.md, round 2): one
 * slide for each item, its photograph whole and its name under it, in a row
 * that moves on by itself. It replaces both the photo slideshow and the list,
 * which stacked about 400px of the band. Above 600px the list and the
 * slideshow stay (ConsultationSection.tsx).
 *
 * `compact` is the `consult=fixed` phone: a smaller square beside the name,
 * for a shorter band again.
 *
 * It loops: after the last slide comes the first, from the right, as if the
 * row went round. Each slide sits at its distance from the current one, and
 * the slide that wraps from the far left to the far right does so off the
 * screen with no transition, so a reader never sees the row run back.
 *
 * A swipe is our own pointer code, not scroll-snap: a snapped scroller ends
 * at its last item, and a loop has none. `touch-action: pan-y` leaves the up
 * and down to the page, so the row never holds the page's scroll.
 *
 * "slideshow", not "carousel", as its roledescription: the card carousels of
 * the same page are found by "carousel" (tests/lpv-cards.spec.ts).
 */
export default function ConsultCarousel({ includes, compact = false }: { includes: Include[]; compact?: boolean }) {
  const n = includes.length;
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const prev = useRef(0);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef<{ x: number; y: number; swipe: boolean | null } | null>(null);
  const { motion, running } = useAutoplay(root);

  /** Where slide `i` sits when slide `at` is current: 0 current, 1 the next, -1 the one before. */
  const place = (i: number, at: number) => {
    const d = (i - at + n) % n;
    return d === n - 1 ? -1 : d;
  };
  const go = (i: number) => {
    prev.current = active;
    setActive(((i % n) + n) % n);
  };

  const down = (e: PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY, swipe: null };
  };
  const move = (e: PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (s.swipe === null && Math.hypot(dx, e.clientY - s.y) > DECIDE_PX) s.swipe = Math.abs(dx) > Math.abs(e.clientY - s.y);
    if (s.swipe) setDrag(dx);
  };
  const up = () => {
    if (drag !== null && Math.abs(drag) > SWIPE_PX) go(active + (drag < 0 ? 1 : -1));
    start.current = null;
    setDrag(null);
  };

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="slideshow"
      aria-label="What the consultation includes"
      className="mt-5"
    >
      <p className="font-sans text-[14.5px] font-bold text-azure">The consultation includes:</p>

      {/* The slides share one grid cell, so the row is as tall as the tallest
          and nothing jumps. The row runs to the card's right edge, where the
          next slide shows a little: the cue that there is more. */}
      <div
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="-mr-5 mt-3 grid touch-pan-y select-none overflow-hidden"
      >
        {includes.map((p, i) => {
          const at = place(i, active);
          const was = place(i, prev.current);
          // A slide that crosses more than one place wraps round: no transition, so it is not seen.
          const jumps = Math.abs(at - was) > 1;
          const offset = `calc(${at} * (100% + ${GAP_PX}px) + ${drag ?? 0}px)`;
          return (
            <figure
              key={p.img}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${p.text}`}
              aria-hidden={at !== 0}
              style={{ transform: `translateX(${offset})` }}
              className={`[grid-area:1/1] flex overflow-hidden rounded-[16px] border border-teal/15 bg-white shadow-card-sm ${
                compact ? "w-[88%] flex-row items-center" : "w-[64%] flex-col"
              } ${drag !== null || jumps ? "" : "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out"}`}
            >
              <span className={`relative aspect-square shrink-0 bg-mint ${compact ? "w-[124px]" : "w-full"}`}>
                <Image
                  src={p.img}
                  alt={p.alt}
                  fill
                  draggable={false}
                  // Below-the-fold carousel slides should not block critical-path LCP rendering.
                  loading="lazy"
                  sizes={compact ? "124px" : "(max-width: 600px) 64vw, 1px"}
                  className="object-cover"
                />
              </span>
              <figcaption className={`flex flex-1 items-center gap-2 ${compact ? "px-4" : "px-3 py-[10px]"}`}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                  <CheckIcon size={12} />
                </span>
                <span className={`font-sans font-semibold leading-[1.3] text-azure ${compact ? "text-[15.5px]" : "text-[14.5px]"}`}>{p.text}</span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* One bar for each slide. The current one fills over 4.5 s, so a
          reader sees when the next comes. A tap shows that slide. */}
      <div className="mt-2 flex gap-[6px]">
        {includes.map((p, i) => (
          <button
            key={p.img}
            type="button"
            aria-label={`Show ${p.text}`}
            aria-current={i === active}
            onClick={() => go(i)}
            className="flex h-6 flex-1 cursor-pointer items-center"
          >
            <span className="block h-1 w-full overflow-hidden rounded-full bg-teal/20">
              {i === active &&
                (motion ? (
                  <ProgressFill key={active} running={running} onDone={() => go(active + 1)} className="h-full w-full bg-teal" />
                ) : (
                  <span className="block h-full w-full bg-teal" />
                ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
