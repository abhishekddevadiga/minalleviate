"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useVariant } from "../VariantContext";

/** How long a card stays in front before the row moves on (LP-VARIANTS-PLAN.md, round 2). */
export const AUTO_ADVANCE_MS = 4500;
/** After a touch, a drag, a hover or a key, the quiet time before the row moves again. */
export const RESUME_AFTER_MS = 6000;
/** The share of a row that must be on the screen for it to move by itself. */
const ON_SCREEN = 0.5;
/** The tilt of a card one place from the centre, in degrees. */
const TILT_DEG = 34;
/** From this track width the row is drawn for a desktop: bigger cards, two on each side. */
const WIDE_PX = 900;
/**
 * The look of the side cards, for a phone and for a desktop.
 * `pull`: how far each place from the centre pulls a card in, as a share of
 * its width. Without it the shrunk side cards sit in their full-size slots
 * with a gap round them; pulled in, they tuck under the card in front.
 * `shrink`: how much smaller each place draws a card. `places`: how many cards
 * on each side show whole; the next one fades out. A phone shows an edge of
 * one card on each side (there are more), a desktop two whole cards, so the
 * row fills the width instead of one small card in the middle of a cream band.
 */
const LOOK = {
  phone: { pull: 0.2, shrink: 0.14, places: 1 },
  wide: { pull: 0.26, shrink: 0.12, places: 2 },
} as const;
/** The depth of the 3D view, in card widths. Lower is a stronger tilt. */
const PERSPECTIVE_CARDS = 3;
/**
 * The row is drawn three times. The visitor is always in the middle copy, with
 * a whole copy on each side, so the last card is followed by the first: after a
 * move ends in an outer copy, the row jumps by one copy to the same picture.
 */
const COPIES = 3;
/** With no scroll for this long, a swipe or a smooth scroll has ended, ms. */
const SETTLE_MS = 120;

/** The keyboard focus ring of the card controls. The site has no global one. */
export const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The state of a row's auto-advance. */
export type AutoAdvance = {
  /** `performance.now()` when the wait for the next step began; null while the row is still. */
  since: number | null;
};

/**
 * Auto-advance for every moving row (LP-VARIANTS-PLAN.md, "Shared rules for
 * motion"): calls `step` every 4.5 s while half of `root` is on the screen and
 * the tab is visible. A touch, drag, wheel or key inside `root` pauses it, and
 * so does a mouse over it or keyboard focus in it; it moves again after 6 s
 * with none of those. An open detail inside `root` (a control with
 * aria-expanded="true", the back of a card) or an open popup holds it until it
 * closes. Never under prefers-reduced-motion, and never with `?motion=off`.
 *
 * Returns when the current wait began, so an indicator can fill over it
 * (`ProgressFill`). The signature `useAutoAdvance(root, step)` is the one the
 * other rows import; keep it.
 */
export function useAutoAdvance(root: RefObject<HTMLElement | null>, step: () => void): AutoAdvance {
  // On unless the URL turns it off: `auto` is the default from round 2.
  const on = useVariant("motion") !== "off";
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  const [since, setSince] = useState<number | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!on || !el || reducedMotion()) return;
    let onScreen = false;
    let touched = false;
    let hover = false;
    let focus = false;
    let timer = 0;
    let quiet = 0;

    const free = () =>
      onScreen &&
      !touched &&
      !hover &&
      !focus &&
      document.visibilityState === "visible" &&
      !el.querySelector('[aria-expanded="true"]') &&
      !document.querySelector('[aria-modal="true"]');
    // One timer: the next step when the row is free, else a look again later.
    // The look again is what ends a hold by a detail or a popup, which close
    // without an event inside the row.
    const arm = () => {
      window.clearTimeout(timer);
      if (free()) {
        timer = window.setTimeout(() => {
          stepRef.current();
          arm();
        }, AUTO_ADVANCE_MS);
        setSince(performance.now());
      } else {
        if (onScreen) timer = window.setTimeout(arm, RESUME_AFTER_MS);
        setSince(null);
      }
    };
    const interact = () => {
      touched = true;
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        touched = false;
        arm();
      }, RESUME_AFTER_MS);
      arm();
    };
    // A touch makes a pointerenter too; only a mouse hovers.
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hover = true;
      arm();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hover = false;
      interact();
    };
    // Keyboard focus only: a tap focuses a button too, and that focus stays
    // after the finger has gone, which would hold the row for good.
    const focusIn = (e: FocusEvent) => {
      if (!(e.target as Element).matches(":focus-visible")) return;
      focus = true;
      arm();
    };
    const focusOut = (e: FocusEvent) => {
      if (!focus || el.contains(e.relatedTarget as Node | null)) return;
      focus = false;
      interact();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting && e.intersectionRatio >= ON_SCREEN - 0.01;
        arm();
      },
      { threshold: [0, ON_SCREEN] },
    );
    // A touch that only scrolls the page past the row counts too: a card
    // moving under the reader's finger is worse than a row that waits.
    const touches = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
    io.observe(el);
    touches.forEach((ev) => el.addEventListener(ev, interact, { passive: true }));
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    document.addEventListener("visibilitychange", arm);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(quiet);
      touches.forEach((ev) => el.removeEventListener(ev, interact));
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
      document.removeEventListener("visibilitychange", arm);
      setSince(null);
    };
  }, [on, root]);

  return { since };
}

const BAR: Keyframe[] = [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }];
/** An SVG stroke drawn with pathLength="1". */
export const RING: Keyframe[] = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }];

/**
 * Runs `keyframes` on the returned ref over the wait that began at `since`.
 * From that moment, not from the mount: the dot or chip that shows the fill
 * can change in the middle of a wait (a carousel's centre changes half way
 * through its scroll), and the new one carries on where the old one was.
 */
export function useProgress<E extends Element>(since: number | null, keyframes: Keyframe[]) {
  const ref = useRef<E>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || since === null) return;
    const a = el.animate(keyframes, { duration: AUTO_ADVANCE_MS, fill: "forwards" });
    a.currentTime = Math.min(AUTO_ADVANCE_MS, performance.now() - since);
    return () => a.cancel();
  }, [since, keyframes]);
  return ref;
}

/** A fill from the left over the wait for the next step: the reader sees when it comes. Nothing while the row is still. */
export function ProgressFill({ since, className }: { since: number | null; className: string }) {
  const ref = useProgress<HTMLSpanElement>(since, BAR);
  if (since === null) return null;
  return <span ref={ref} aria-hidden data-progress className={`pointer-events-none absolute inset-0 origin-left ${className}`} style={{ transform: "scaleX(0)" }} />;
}

/**
 * The 3D card row of the doctors, the conditions and the treatments.
 *
 * Native scroll-snap does the swipe, so a phone gets its own momentum and
 * snapping. A scroll handler then draws each card from its distance to the
 * centre: upright and full size in the middle, smaller and turned back to
 * each side, outer edge away, like cards round a drum. Transforms only,
 * written straight to the DOM in one animation frame, so the swipe never
 * waits for React. The row loops (COPIES), and it moves by itself
 * (`useAutoAdvance`), the centre dot filling over the wait.
 *
 * A tap on a side card brings it to the centre; the card's own control (the
 * reveal) answers only in the centre. Dots under the row, arrows beside it on a
 * desktop, where there is no swipe.
 */
export default function Carousel3D<T>({
  items,
  label,
  slideLabel,
  width,
  children,
}: {
  items: T[];
  /** What the row is, read out as "… carousel". */
  label: string;
  /** The name of one card, for its slide and its dot. */
  slideLabel: (item: T, i: number) => string;
  /** The width of one card, a CSS length (`clamp()` is fine). */
  width: string;
  children: (item: T, active: boolean) => ReactNode;
}) {
  const n = items.length;
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  // The centre card, counted over all three copies: n to 2n - 1 at rest.
  const [active, setActive] = useState(n);
  const activeRef = useRef(n);
  const frame = useRef(0);
  const settleTimer = useRef(0);
  const touching = useRef(false);

  const paint = useCallback(() => {
    frame.current = 0;
    const t = track.current;
    if (!t) return;
    const look = t.clientWidth >= WIDE_PX ? LOOK.wide : LOOK.phone;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = activeRef.current;
    let bestD = Infinity;
    slides.current.forEach((slide, i) => {
      if (!slide) return;
      // Places from the centre: 0 in the middle, 1 for the next card, signed.
      const d = (slide.offsetLeft + slide.offsetWidth / 2 - mid) / slide.offsetWidth;
      const a = Math.abs(d);
      const card = slide.firstElementChild as HTMLElement;
      card.style.transform =
        `perspective(${slide.offsetWidth * PERSPECTIVE_CARDS}px) translateX(${-Math.sign(d) * Math.min(a, look.places + 1) * look.pull * 100}%) ` +
        `rotateY(${clamp(d, -1, 1) * TILT_DEG}deg) scale(${1 - Math.min(a, look.places) * look.shrink})`;
      // Opaque up to the last place that shows, then gone: a half-clear card
      // over the one behind it showed both at once.
      card.style.opacity = String(clamp(look.places + 1 - a, 0, 1));
      slide.style.zIndex = String(Math.max(0, 100 - Math.round(a * 10)));
      if (a < bestD) [best, bestD] = [i, a];
    });
    if (best !== activeRef.current) {
      activeRef.current = best;
      setActive(best);
    }
  }, []);

  const centreOn = useCallback((i: number, smooth: boolean) => {
    const t = track.current;
    const s = slides.current[i];
    if (!t || !s) return;
    t.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - t.clientWidth / 2, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
  }, []);

  // A move that ended in an outer copy jumps to the same card in the middle
  // copy. Every card sits where it sat, so nothing on the screen changes. Not
  // while a finger is on the row: a jump under a touch can stop its swipe.
  const settle = useCallback(() => {
    const t = track.current;
    const a = activeRef.current;
    if (!t || touching.current || (a >= n && a < 2 * n)) return;
    const first = slides.current[0];
    const second = slides.current[n];
    if (!first || !second) return;
    const copy = second.offsetLeft - first.offsetLeft;
    t.scrollLeft += a < n ? copy : -copy;
    paint();
  }, [n, paint]);

  const onScroll = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(paint);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(settle, SETTLE_MS);
  }, [paint, settle]);

  // Before the first paint: start on the first card of the middle copy, so
  // the cards never show flat or at the wrong place for a frame.
  useLayoutEffect(() => {
    centreOn(n, false);
    paint();
    // A new width moves the cards under the centre; a new height (a phone's
    // address bar coming and going) does not, and a jump then could cut a swipe.
    let w = window.innerWidth;
    const resize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      centreOn(activeRef.current, false);
      onScroll();
    };
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame.current);
      window.clearTimeout(settleTimer.current);
    };
  }, [n, centreOn, paint, onScroll]);

  const go = useCallback((i: number) => centreOn(clamp(i, 0, COPIES * n - 1), true), [centreOn, n]);

  // Always one step on: after the last card, the first card of the next copy.
  const { since } = useAutoAdvance(root, () => go(activeRef.current + 1));

  const shown = active % n;
  const arrow = `absolute top-1/2 z-[200] flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white text-azure shadow-card hover:text-teal max-[900px]:hidden ${focusRing}`;

  return (
    // `isolate`: the slides' z-index (up to 100) and the arrows' (200) rank
    // only inside the row. Without it they rose over the sticky header (60),
    // the phone CTA bar (50) and the compare sheet (71).
    <div ref={root} role="region" aria-roledescription="carousel" aria-label={label} style={{ "--w": width } as CSSProperties} className="isolate">
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          onTouchStart={() => {
            touching.current = true;
          }}
          onTouchEnd={() => {
            touching.current = false;
            onScroll();
          }}
          // The row runs to the edges of the screen, on a phone and on a
          // desktop, so the side cards show. The band clips what is past the
          // edge (`overflow-x-clip` on the section): 100vw counts a desktop
          // scroll bar.
          className="relative mx-[calc(50%-50vw)] flex snap-x snap-mandatory overflow-x-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Spacers, not padding: a percentage padding is of the parent's
              width, not the row's. Half the row less half a card lets the
              outer cards centre. */}
          <div aria-hidden className="w-[calc(50%-var(--w)/2)] shrink-0" />
          {Array.from({ length: COPIES * n }, (_, k) => {
            const item = items[k % n];
            const real = k >= n && k < 2 * n;
            return (
              <div
                key={k}
                ref={(el) => {
                  slides.current[k] = el;
                }}
                // Only the middle copy is read out and takes focus; the other
                // two are pictures of it, there for the loop.
                {...(real && { role: "group", "aria-roledescription": "slide", "aria-label": `${(k % n) + 1} of ${n}: ${slideLabel(item, k % n)}` })}
                aria-hidden={real ? undefined : true}
                className="relative w-[var(--w)] shrink-0 snap-center"
                // A side card's control is not live: the tap brings it to the centre.
                onClickCapture={(e) => {
                  if (k === activeRef.current) return;
                  e.preventDefault();
                  e.stopPropagation();
                  go(k);
                }}
                onFocus={() => k !== activeRef.current && go(k)}
              >
                <div className="h-full will-change-transform">
                  {/* `inert` on the inside only: a tap on a copy still lands
                      on this slide, which brings it to the centre. */}
                  <div className="h-full" inert={!real}>
                    {children(item, k === active)}
                  </div>
                </div>
              </div>
            );
          })}
          <div aria-hidden className="w-[calc(50%-var(--w)/2)] shrink-0" />
        </div>
        <button type="button" aria-label="Previous" onClick={() => go(activeRef.current - 1)} className={`${arrow} left-0`}>
          <Chevron flip />
        </button>
        <button type="button" aria-label="Next" onClick={() => go(activeRef.current + 1)} className={`${arrow} right-0`}>
          <Chevron />
        </button>
      </div>
      {/* One line, whatever the count: the 14 back-pain conditions wrapped one
          dot onto a second line at 390px. Past the width, the 24px targets
          shrink a little each; the centre bar keeps its size. */}
      <div className="mt-1 flex justify-center">
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show ${slideLabel(item, i)}`}
            aria-current={i === shown || undefined}
            onClick={() => go(activeRef.current - shown + i)}
            // 24px targets around 8px dots.
            className={`flex h-6 min-w-0 basis-6 cursor-pointer items-center justify-center rounded-full ${i === shown ? "shrink-0 px-1" : "shrink"} ${focusRing}`}
          >
            {/* The centre dot is a short bar that fills over the wait for the next card. */}
            <span
              className={`relative block h-2 overflow-hidden rounded-full transition-[width,background-color] duration-300 ${
                i === shown ? `w-7 ${since === null ? "bg-teal" : "bg-teal/25"}` : "w-2 bg-azure/25"
              }`}
            >
              {i === shown && <ProgressFill since={since} className="bg-teal" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={flip ? "rotate-180" : ""}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/**
 * A card with a front and a back. A tap on the front lays the back over it; a
 * tap on the back takes it away. A fade and a short slide, not a 3D turn:
 * text drawn on the far side of a 3D turn came out soft on a phone. Both
 * faces sit in one grid cell, so the card is as tall as its taller face and
 * the back never spills out. `active: false` (the card left the centre)
 * puts the front back. While the back shows, its front says
 * aria-expanded="true", and that holds the auto-advance (useAutoAdvance).
 */
export function RevealCard({
  active = true,
  label,
  front,
  back,
}: {
  active?: boolean;
  /** Read out for the front: what a tap shows. */
  label: string;
  front: ReactNode;
  back: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (!active && open) setOpen(false);
  const face = "relative overflow-hidden rounded-[18px] border border-card-border shadow-card-sm [grid-area:1/1]";
  return (
    <div className="grid h-full">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        inert={open}
        onClick={() => setOpen(true)}
        className={`${face} flex cursor-pointer flex-col bg-white p-0 text-left ${focusRing}`}
      >
        {front}
        {/* The cue that the card has more. */}
        <span aria-hidden className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-teal shadow-card-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>
      <div
        inert={!open}
        className={`${face} flex flex-col bg-mint transition-[opacity,transform] duration-300 ease-smooth motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        {/* The whole back takes it away again; its links sit above. */}
        <button type="button" aria-label="Close" onClick={() => setOpen(false)} className={`absolute inset-0 cursor-pointer rounded-[18px] ${focusRing}`} />
        <div className="pointer-events-none relative flex flex-1 flex-col p-5 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">{back}</div>
      </div>
    </div>
  );
}
