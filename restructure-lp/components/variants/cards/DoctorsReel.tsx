"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import Registration from "@/restructure-lp/components/doctor/Registration";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import type { DoctorsProps } from "../DoctorsSection";
import { useVariant } from "../VariantContext";
import { focusRing, reducedMotion, useAutoAdvance } from "./Carousel3D";
import { Portrait, TEAM_ALT, TEAM_PHOTO, VideoSwipe } from "./Doctors";

/*
 * The numbers below are the ones of the design prototype the client saw
 * (alleviate-doctors.vercel.app, "Variation 1 · Turning reel", read on
 * 27 Oct 2026), so the copy turns and looks as that one does.
 */
/** The space between two cards on the drum, px. */
const GAP_PX = 22;
/** The drum's radius, in card widths. Lower is a tighter curl. */
const RADIUS_CARDS = 2.1;
/** How far in front of the drum the eye sits, in radii. Lower is a stronger 3D. */
const EYE_RADII = 2.1;
/** How fast the drum turns by itself, px of card face per second: one card in about 14 s on a desktop. */
const SPEED_PX_S = 32;
/** An arrow key moves the drum one card, easing in over about this time, ms. */
const EASE_MS = 110;
/** A finger or a mouse that moves less than this was a tap, px. */
const TAP_SLOP_PX = 6;
/** The longest frame the turn counts, ms: after a stall the drum does not leap. */
const MAX_FRAME_MS = 64;
/**
 * The doctors go round the drum twice. A card sits ±90° from the front at
 * most; with one copy of eight, a card that leaves at one edge would come
 * back in at the other while the visitor watches it go.
 */
const COPIES = 2;

type Props = DoctorsProps & { ref: Ref<HTMLElement> };
const noop = () => {};
/** One card's step along the drum, px: its width (transforms aside) and the gap. */
const pitchOf = (cards: (HTMLElement | null)[]) => (cards[0]?.offsetWidth ?? 0) + GAP_PX;

/**
 * `doctors=reel`: the doctors on a turning drum, as the prototype's "Turning
 * reel". The drum turns slowly by itself; a drag or a swipe turns it by
 * hand, the arrow keys one card at a time. A doctor's credentials open under
 * the name on a hover (mouse) or a tap (touch), and for the front card while
 * the arrow keys drive it.
 *
 * When it may turn is the shared rule (useAutoAdvance, round 2 of the plan):
 * only on the screen in a visible tab, never under reduced motion or
 * `motion=off`, still while a finger, a mouse or the keyboard is on it, and
 * again 6 s after. Its `since` is set exactly while the row is free, so the
 * drum reads it as "may turn" and ignores the 4.5 s steps. Open credentials
 * and the Pause button hold it as well.
 *
 * Each card is placed by hand on every frame (transform, z-index), outside
 * React, so a drag never waits for a render.
 */
export default function DoctorsReel({ ref, doctors, doctorVideos, hub }: Props) {
  const readLight = hub ? copyLight : mutedLight;
  const cards = Array.from({ length: COPIES }, () => doctors).flat();
  const count = cards.length;

  const reel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  // The drum's state, read by the frame loop: `pos` is the card at the front,
  // in cards (fractions while it turns); `to`, where an arrow key sends it.
  const drum = useRef({ pos: 0, to: null as number | null, drag: null as { x: number; from: number; moved: boolean } | null, last: 0, frame: 0 });
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [canTurn, setCanTurn] = useState(false);
  const motion = useVariant("motion");
  const { since } = useAutoAdvance(reel, noop);
  const running = since !== null && !paused && open === null;
  const runningRef = useRef(running);

  const paint = useCallback(() => {
    const st = stage.current;
    const cw = els.current[0]?.offsetWidth;
    if (!st || !cw) return;
    const w = st.clientWidth;
    const r = RADIUS_CARDS * cw;
    const step = (cw + GAP_PX) / r;
    st.style.perspective = `${r * EYE_RADII}px`;
    els.current.forEach((card, t) => {
      if (!card) return;
      // Places from the front, -count/2 to count/2: the loop.
      let d = (((t - drum.current.pos) % count) + count) % count;
      if (d > count / 2) d -= count;
      const a = d * step;
      if (Math.abs(a) > Math.PI / 2) {
        card.style.visibility = "hidden";
        return;
      }
      const z = r * (Math.cos(a) - 1);
      card.style.visibility = "visible";
      card.style.transform = `translate3d(${w / 2 + r * Math.sin(a) - cw / 2}px,0,${z}px) rotateY(${(a * 180) / Math.PI}deg)`;
      card.style.zIndex = String(Math.round(1000 + z));
    });
  }, [count]);

  // One frame: ease towards an arrow key's card, else turn if free. The loop
  // stops when nothing moves, so a still drum costs nothing.
  const tick = useCallback(
    (now: number) => {
      const s = drum.current;
      const dt = Math.min(MAX_FRAME_MS, now - s.last);
      s.last = now;
      if (s.to !== null) {
        s.pos += (s.to - s.pos) * Math.min(1, dt / EASE_MS);
        if (Math.abs(s.to - s.pos) * pitchOf(els.current) < 0.5) {
          s.pos = s.to;
          s.to = null;
        }
      } else if (runningRef.current && !s.drag) {
        s.pos += (SPEED_PX_S * dt) / 1000 / pitchOf(els.current);
      }
      paint();
      s.frame = s.to !== null || runningRef.current ? requestAnimationFrame(tick) : 0;
    },
    [paint],
  );
  const kick = useCallback(() => {
    const s = drum.current;
    if (s.frame) return;
    s.last = performance.now();
    s.frame = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    runningRef.current = running;
    if (running) kick();
  }, [running, kick]);

  useEffect(() => setCanTurn(motion !== "off" && !reducedMotion()), [motion]);

  // Placed before the first paint, and again for a new width.
  useLayoutEffect(() => {
    const s = drum.current;
    paint();
    const ro = new ResizeObserver(paint);
    if (stage.current) ro.observe(stage.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.frame);
      s.frame = 0;
    };
  }, [paint]);

  // The drag follows the pointer past the drum's edge, so it listens on the window.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const g = drum.current.drag;
      if (!g) return;
      const dx = e.clientX - g.x;
      if (Math.abs(dx) > TAP_SLOP_PX) g.moved = true;
      if (!g.moved) return;
      drum.current.pos = g.from - dx / pitchOf(els.current);
      paint();
    };
    const end = (e: PointerEvent) => {
      const g = drum.current.drag;
      if (!g) return;
      drum.current.drag = null;
      // A mouse reads the credentials on a hover; a page scroll that began
      // on the drum ends in pointercancel and is not a tap.
      if (g.moved || e.type === "pointercancel" || e.pointerType === "mouse") return;
      const hit = (e.target as Element).closest<HTMLElement>("[data-card]");
      const k = hit ? Number(hit.dataset.card) : null;
      setOpen((o) => (k === null || o === k ? null : k));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [paint]);

  const onKeyDown = (e: KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const s = drum.current;
    const to = Math.round(s.to ?? s.pos) + by;
    // The card that comes to the front shows its credentials: the keyboard's hover.
    setOpen(((to % count) + count) % count);
    if (reducedMotion()) {
      s.pos = to;
      s.to = null;
      paint();
    } else {
      s.to = to;
      kick();
    }
  };

  // Hover shows the credentials only with a real mouse: a phone keeps a
  // "hover" on the last card tapped, and the tap toggles them itself.
  const shown = "group-data-[open]:grid-rows-[1fr] group-data-[open]:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:grid-rows-[1fr] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100";

  return (
    <section ref={ref} className={`reveal-section overflow-x-clip bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        {/* As the current design: the team photo beside the heading, under
            it on a phone; the ad pages keep the client's heading, a site
            page makes no comparison (NMC clause 8.3(ii)). */}
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,480px)] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-6">
          {hub ? (
            <SectionHead kicker="The team" title="Our doctors" light />
          ) : (
            <SectionHead kicker="Our doctors" title="Real credentials, not one doctor stretched thin" light />
          )}
          <Photo
            src={TEAM_PHOTO}
            alt={TEAM_ALT}
            className="aspect-[3/2] w-full rounded-[22px] shadow-[0_24px_50px_-26px_rgba(35,70,84,.45)] max-[900px]:aspect-[16/10] max-[600px]:rounded-[18px]"
            sizes="(max-width: 900px) 100vw, 480px"
          />
        </div>
      </div>

      {/* `isolate`: the cards' z-index (up to 1000) ranks only inside the
          reel, never over the sticky header, the CTA bar or the compare
          sheet. Full width, as the prototype: the section clips the drum. */}
      <div
        ref={reel}
        tabIndex={0}
        aria-label="Doctors reel: use the left and right arrow keys to move through it"
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(null)}
        className={`isolate mt-14 rounded-[12px] max-[600px]:mt-9 ${focusRing}`}
      >
        {/* The cards are pictures of the list under them, twice over: hidden
            from a screen reader, which reads the list instead. */}
        <div
          ref={stage}
          aria-hidden
          // pan-y: an upright swipe still scrolls the page, a sideways one turns the drum.
          className="relative h-[calc(var(--cw)*0.8+140px)] cursor-grab touch-pan-y select-none [--cw:76vw] [transform-style:preserve-3d] active:cursor-grabbing min-[640px]:[--cw:50vw] min-[1024px]:[--cw:min(31vw,440px)]"
          onPointerDown={(e) => {
            const s = drum.current;
            s.to = null;
            s.drag = { x: e.clientX, from: s.pos, moved: false };
          }}
        >
          {cards.map((d, t) => (
            <div
              key={t}
              ref={(el) => {
                els.current[t] = el;
              }}
              data-card={t}
              data-open={open === t || undefined}
              className="group absolute left-0 top-0 w-[var(--cw)] will-change-transform [backface-visibility:hidden]"
            >
              <div className="rounded-[12px] border border-azure/85 bg-[#f6f3ea] p-[6px] pb-0 shadow-[0_18px_36px_-24px_rgba(22,48,59,.45)]">
                {/* The current cards' framing (Portrait): the clinic photos'
                    square tile with the Alleviate sign, else the portrait from
                    its top. 5:4 as the prototype; it trims only the top and
                    bottom of the square, so the sign stays whole. No pointer on
                    the photo: a mouse drag would pick the image up instead. */}
                <Portrait
                  d={d}
                  className="aspect-[5/4] w-full rounded-[7px]"
                  imgClassName="pointer-events-none transition-transform duration-[800ms] ease-smooth [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 460px"
                />
                <div className="flex h-[42px] items-center justify-between gap-3 px-1.5">
                  <p className="truncate font-sans text-[14.5px] font-bold text-azure">{d.name}</p>
                  {/* The cue that the card has more: it turns as they open. */}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-lime text-azure ring-1 ring-azure transition-transform duration-[350ms] ease-smooth group-data-[open]:rotate-90 [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-90">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M7 7h10v10M7 17 17 7" />
                    </svg>
                  </span>
                </div>
                <div className="px-1.5 pb-2">
                  {/* Rows from 0fr to 1fr: the credentials open to their own height. */}
                  <div data-creds className={`grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-[450ms,300ms] ease-smooth ${shown}`}>
                    <div className="overflow-hidden">
                      <p className={`pt-1.5 text-[13px] leading-[1.55] ${readLight}`}>{d.quals}</p>
                      <Registration value={d.registration} className={`mt-1.5 pb-1 font-sans text-[12px] font-medium tabular-nums ${readLight}`} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-content px-6">
        <div className="mt-5 flex items-center gap-3">
          {/* Only while the drum can turn: with motion off it stands still anyway. */}
          {canTurn && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border border-azure/20 bg-white px-3.5 font-sans text-[13px] font-bold text-azure transition-colors hover:border-azure/40 ${focusRing}`}
            >
              <svg aria-hidden width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                {paused ? <path d="M6 3 20 12 6 21Z" /> : <path d="M6 4h3v16H6zM15 4h3v16h-3z" />}
              </svg>
              {paused ? "Play" : "Pause"}
            </button>
          )}
          <p className="text-[13px] text-muted">
            <span className="hidden [@media(pointer:fine)]:inline">Drag the reel, or use the arrow keys · hover a doctor for credentials</span>
            <span className="[@media(pointer:fine)]:hidden">Swipe the reel · tap a doctor for credentials</span>
          </p>
        </div>
        <ul className="sr-only">
          {doctors.map((d) => (
            <li key={d.slug}>
              {d.name}. {d.quals}. <Registration value={d.registration} />
            </li>
          ))}
        </ul>
        {has(doctorVideos) && <VideoSwipe videos={doctorVideos} />}
      </div>
    </section>
  );
}
