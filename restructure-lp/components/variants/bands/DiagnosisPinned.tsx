"use client";

import Image from "next/image";
import { AiMark, isAiImage } from "@/components/ui/AiMark";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { DiagnosisStep } from "@/restructure-lp/data/conditionPages";
import { STEP_ART, StepCardBody } from "@/restructure-lp/components/sections/DiagnosisSteps";

/**
 * Scroll for each step, in % of the screen's height. About half a screen
 * (LP-VARIANTS-PLAN.md round 2): enough that a step does not flick past,
 * little enough that the page does not feel longer.
 */
const STEP_SCROLL_SVH = 50;

/**
 * The photograph's side on a wide screen: the screen's height under the
 * header less 24px above and below, from 380px to 720px, and never more than
 * half the width, so the steps keep room beside it. It was 420px, which on
 * a laptop left about 170px of empty band above it and below it.
 */
const PHOTO_WIDE = "clamp(380px, min(100svh - var(--pin-top) - 48px, 50vw), 720px)";

/**
 * The same, for the frame of two stacked scans (420:456). The column is
 * narrower by that ratio so the frame is as tall as a square one would be,
 * and still fits under the header.
 */
const PHOTO_WIDE_PAIRED = `calc(${PHOTO_WIDE} * 420 / 456)`;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * `diagnosis=pinned`: "Your first visit" stays on the screen, just under the
 * landing header, while the visitor scrolls, and the scroll walks through the
 * steps. The photograph changes, the step card changes, and the bars over the
 * photograph fill as the next step comes. At the last step the band lets go
 * and the page carries on.
 *
 * It is CSS `position: sticky` over a spacer of (steps - 1) half-screens, so
 * the scroll stays the browser's own: a flick goes straight past, and nothing
 * can hold the page. Scroll only, never a timer: the client turned the
 * autoplay down ("like a GIF" on a phone). A tap on a bar, or on a step on a
 * wide screen, scrolls to that step.
 *
 * A phone shows the current card alone under the photograph. A wide screen
 * lists all five beside it, the current one open, the others its title only,
 * so the list fits a laptop's screen while it is pinned.
 *
 * With `prefers-reduced-motion`, a plain list of the steps: nothing pins, nothing changes.
 */
export default function DiagnosisPinned({ steps }: { steps: DiagnosisStep[] }) {
  const n = steps.length;
  const track = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  // Where the scroll is through the steps, 0 to n-1, between steps too.
  const [pos, setPos] = useState(0);
  // The bottom of the sticky header, where the band pins.
  const [top, setTop] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setStill(true);
    let frame = 0;
    const measure = () => {
      frame = 0;
      const el = track.current;
      const room = spacer.current?.offsetHeight ?? 0;
      if (!el || !room) return;
      // The header and the strip under it are one sticky block (LandingHeader.tsx).
      const head = Math.max(0, document.querySelector("header")?.parentElement?.getBoundingClientRect().bottom ?? 0);
      setTop(head);
      setPos(clamp((head - el.getBoundingClientRect().top) / room, 0, 1) * (n - 1));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [n]);

  if (still)
    return (
      <ol className="mt-8 grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
        {steps.map((s) => (
          <li key={s.num} className="rounded-[16px] border border-card-border bg-white px-4 py-[14px]">
            <StepCardBody step={s} on />
          </li>
        ))}
      </ol>
    );

  const active = Math.round(pos);
  // The back page's SI joint ultrasound is a pair of 1.87:1 scans, stacked.
  // The frame is taller than a square for every step, so it does not change
  // size as the steps change.
  const paired = steps.some((s) => s.photo?.imgs);
  const pairShown = Boolean(steps[active]?.photo?.imgs);
  /** Scrolls the page to where step `i` is current. */
  const goTo = (i: number) => {
    const el = track.current;
    const room = spacer.current?.offsetHeight ?? 0;
    if (!el) return;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - top + (room * i) / (n - 1) });
  };

  return (
    <div ref={track} className="mt-8 max-[900px]:mt-6">
      <div
        style={{ top, "--pin-top": `${top}px`, "--pin-photo": paired ? PHOTO_WIDE_PAIRED : PHOTO_WIDE } as CSSProperties}
        className="sticky grid min-h-[calc(100svh-var(--pin-top))] grid-cols-[var(--pin-photo)_1fr] content-center items-center gap-14 py-4 max-[900px]:min-h-0 max-[900px]:grid-cols-1 max-[900px]:content-start max-[900px]:gap-4 max-[900px]:py-3"
      >
        {/* A wide screen: the stage fills the screen under the header, its
            content in the middle, and the photograph grows with the screen's
            height, so little of the stage is empty above and below it. A
            phone: from the top, so the card stays clear of the CTA bar. */}
        {/* --- The photograph, and a bar for each step over it --- */}
        {/* On a phone it is the column's width, and as tall as the screen
            allows: it leaves 330px under the header for the longest card
            (~230px at 360px wide), the line under it, the gaps, and the 60px
            CTA bar at the foot (ui/MobileCTABar.tsx). So the band fills the
            screen down to the CTA bar on any phone. A square photo left up
            to 220px empty under the card on a tall phone. */}
        <div className={`relative mx-auto ${paired ? "aspect-[420/456]" : "aspect-square"} w-full overflow-hidden rounded-[24px] bg-mint shadow-card max-[900px]:aspect-auto max-[900px]:h-[clamp(180px,calc(100svh-var(--pin-top)-330px),520px)] max-[900px]:max-w-[420px]`}>
          {steps.map((s, i) => {
            const art = STEP_ART[s.title];
            if (s.photo?.imgs)
              return (
                <span
                  key={s.title}
                  className={`absolute inset-0 grid grid-rows-2 gap-1 bg-black transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
                >
                  {s.photo.imgs.map((p) => (
                    <span key={p.img} className="relative block">
                      <Image src={p.img} alt={i === active ? p.alt : ""} fill sizes="(max-width: 900px) 420px, 720px" className="object-cover" />
                    </span>
                  ))}
                </span>
              );
            return (
              art && (
                <Image
                  key={s.title}
                  src={s.photo?.img ?? art.img}
                  alt={i === active ? (s.photo?.alt ?? art.alt) : ""}
                  fill
                  sizes="(max-width: 900px) 420px, 720px"
                  className={`object-cover transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
                />
              )
            );
          })}
          {steps[active] && isAiImage(steps[active].photo?.img ?? STEP_ART[steps[active].title]?.img ?? "") && <AiMark />}
          {/* Not on the scan pair: the shade would dim the scan's labels. */}
          {!pairShown && <span className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />}
          {/* Bar i fills while the scroll goes from step i-1 to step i; the
              card changes when it is half full. */}
          <span className="absolute inset-x-3 top-2 flex gap-[6px]">
            {steps.map((s, i) => (
              <button
                key={s.num}
                type="button"
                aria-label={`Step ${s.num}: ${s.title}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => goTo(i)}
                className="flex h-6 flex-1 cursor-pointer items-center"
              >
                <span className="block h-[5px] w-full overflow-hidden rounded-full bg-white/40">
                  <span
                    className="block h-full w-full origin-left bg-white"
                    style={{ transform: `scaleX(${i === 0 ? 1 : clamp(pos - (i - 1), 0, 1)})` }}
                  />
                </span>
              </button>
            ))}
          </span>
        </div>

        {/* --- The steps --- */}
        {/* A phone: the cards share one grid cell, so the band keeps the
            height of the longest and nothing under it moves. */}
        <ol className="flex flex-col gap-2 max-[900px]:grid">
          {steps.map((s, i) => {
            const on = i === active;
            return (
              <li
                key={s.num}
                className={`transition-opacity duration-300 max-[900px]:[grid-area:1/1] ${on ? "" : "max-[900px]:invisible max-[900px]:opacity-0"}`}
              >
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className={`block w-full rounded-[16px] border px-4 py-[14px] text-left transition-colors max-[900px]:h-full max-[900px]:cursor-default ${on ? "border-teal/30 bg-white shadow-card-sm" : "border-transparent"}`}
                >
                  <StepCardBody step={s} on={on} fold={!on} />
                </button>
              </li>
            );
          })}
        </ol>
        {/* A phone sees one card at a time: say where it is, and that the
            page goes on. */}
        <p className="hidden text-center font-sans text-[13px] font-bold text-teal max-[900px]:block" aria-hidden>
          Step {active + 1} of {n}
          <span className="font-medium text-[#46585e]">{active < n - 1 && " · scroll for the next"}</span>
        </p>
      </div>
      <div ref={spacer} aria-hidden style={{ height: `${(n - 1) * STEP_SCROLL_SVH}svh` }} />
    </div>
  );
}
