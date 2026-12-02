"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import Registration from "@/restructure-lp/components/doctor/Registration";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import type { DoctorsProps } from "../DoctorsSection";
import { focusRing, reducedMotion, useAutoAdvance } from "./Carousel3D";
import { Portrait, TEAM_ALT, TEAM_PHOTO, VideoSwipe } from "./Doctors";

/*
 * The numbers below are the ones of the design prototype the client saw
 * (alleviate-doctors.vercel.app, "Variation 4 · Centre stage", read on
 * 28 Oct 2026), so the copy moves and looks as that one does.
 */
/** The space between two cards, px. */
const GAP_PX = 28;
/** How fast the row slides by itself, px per second: one card in about 11 s. */
const SPEED_PX_S = 26;
/** The side cards' size against the centre one. */
const SIDE_SCALE = 0.88;
/** The side cards' opacity: they read as further back. */
const SIDE_OPACITY = 0.62;
/** A card nearer the centre than this, in cards, is "at the centre" and shows its credentials. */
const FOCUS_CARDS = 0.3;
/** An arrow key moves the row one card, easing in over about this time, ms. */
const EASE_MS = 110;
/** A finger or a mouse that moves less than this was a tap, px. */
const TAP_SLOP_PX = 6;
/** The longest frame the slide counts, ms: after a stall the row does not leap. */
const MAX_FRAME_MS = 64;
/**
 * The doctors go round twice, as the prototype: with one copy of eight, a
 * card that leaves at one edge of a wide screen would come back in at the
 * other while the visitor watches it go.
 */
const COPIES = 2;

type Props = DoctorsProps & { ref: Ref<HTMLElement> };
const noop = () => {};
/** One card's step along the row, px: its width (transforms aside) and the gap. */
const pitchOf = (cards: (HTMLElement | null)[]) => (cards[0]?.offsetWidth ?? 0) + GAP_PX;

/**
 * `doctors=stage`: the doctors on a flat row that slides slowly by itself, as
 * the prototype's "Centre stage". The card at the centre grows to full size,
 * draws a teal bar under the name and shows its credentials. A side card is
 * smaller and paler. A drag or a swipe moves the row by hand, the arrow keys
 * one card at a time. A hover (mouse) or a tap (touch) also shows a side
 * card's credentials.
 *
 * When it may slide is the shared rule (useAutoAdvance), as DoctorsReel: only
 * on the screen in a visible tab, never under reduced motion or `motion=off`,
 * still while a finger, a mouse or the keyboard is on it, and again 6 s after.
 * A tapped card holds it as well. No Pause button: the client asked for it
 * to go (28 Oct 2026). A hover, a touch or a tap stops the row.
 *
 * Each card is placed by hand on every frame (transform, opacity, the focus
 * mark), outside React, so a drag never waits for a render.
 */
export default function DoctorsStage({ ref, doctors, doctorVideos, hub }: Props) {
  const readLight = hub ? copyLight : mutedLight;
  const cards = Array.from({ length: COPIES }, () => doctors).flat();
  const count = cards.length;

  const row = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  // The row's state, read by the frame loop: `pos` is the card at the centre,
  // in cards (fractions while it slides); `to`, where an arrow key sends it.
  const slide = useRef({ pos: 0, to: null as number | null, drag: null as { x: number; from: number; moved: boolean } | null, last: 0, frame: 0 });
  const [open, setOpen] = useState<number | null>(null);
  const { since } = useAutoAdvance(row, noop);
  const running = since !== null && open === null;
  const runningRef = useRef(running);

  const paint = useCallback(() => {
    const st = stage.current;
    const cw = els.current[0]?.offsetWidth;
    if (!st || !cw) return;
    const w = st.clientWidth;
    const pitch = cw + GAP_PX;
    els.current.forEach((card, t) => {
      if (!card) return;
      // Places from the centre, -count/2 to count/2: the loop.
      let d = (((t - slide.current.pos) % count) + count) % count;
      if (d > count / 2) d -= count;
      // 1 at the centre, 0 one card away and further, smoothstep between.
      const near = Math.max(0, 1 - Math.abs(d));
      const k = near * near * (3 - 2 * near);
      card.style.transform = `translate3d(${w / 2 + d * pitch - cw / 2}px,0,0) scale(${SIDE_SCALE + (1 - SIDE_SCALE) * k})`;
      card.style.opacity = String(SIDE_OPACITY + (1 - SIDE_OPACITY) * k);
      card.style.zIndex = String(Math.round(10 * k));
      card.toggleAttribute("data-focus", Math.abs(d) < FOCUS_CARDS);
    });
  }, [count]);

  // One frame: ease towards an arrow key's card, else slide if free. The loop
  // stops when nothing moves, so a still row costs nothing.
  const tick = useCallback(
    (now: number) => {
      const s = slide.current;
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
    const s = slide.current;
    if (s.frame) return;
    s.last = performance.now();
    s.frame = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    runningRef.current = running;
    if (running) kick();
  }, [running, kick]);

  // Placed before the first paint, and again for a new width.
  useLayoutEffect(() => {
    const s = slide.current;
    paint();
    const ro = new ResizeObserver(paint);
    if (stage.current) ro.observe(stage.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.frame);
      s.frame = 0;
    };
  }, [paint]);

  // The drag follows the pointer past the row's edge, so it listens on the window.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const g = slide.current.drag;
      if (!g) return;
      const dx = e.clientX - g.x;
      if (Math.abs(dx) > TAP_SLOP_PX) g.moved = true;
      if (!g.moved) return;
      slide.current.pos = g.from - dx / pitchOf(els.current);
      paint();
    };
    const end = (e: PointerEvent) => {
      const g = slide.current.drag;
      if (!g) return;
      slide.current.drag = null;
      // A mouse reads the credentials on a hover; a page scroll that began
      // on the row ends in pointercancel and is not a tap.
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

  // The centre card shows its credentials by itself, so the keys only move the row.
  const onKeyDown = (e: KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const s = slide.current;
    const to = Math.round(s.to ?? s.pos) + by;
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
  const hover = "[@media(hover:hover)_and_(pointer:fine)]:group-hover";
  const shown = `group-data-[focus]:grid-rows-[1fr] group-data-[focus]:opacity-100 group-data-[open]:grid-rows-[1fr] group-data-[open]:opacity-100 ${hover}:grid-rows-[1fr] ${hover}:opacity-100`;
  const lift = `shadow-[0_16px_34px_-26px_rgba(35,70,84,.55)] transition-shadow duration-[400ms] group-data-[open]:shadow-[0_24px_44px_-26px_rgba(35,70,84,.6)] ${hover}:shadow-[0_24px_44px_-26px_rgba(35,70,84,.6)]`;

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

      {/* `isolate`: the cards' z-index ranks only inside the row, never over
          the sticky header or the CTA bar. Full width, as the prototype. The
          same label as the reel, so the reviews and tests find the row. */}
      <div
        ref={row}
        tabIndex={0}
        aria-label="Doctors reel: use the left and right arrow keys to move through it"
        onKeyDown={onKeyDown}
        className={`isolate mt-9 rounded-[12px] max-[600px]:mt-6 ${focusRing}`}
      >
        {/* The cards are pictures of the list under them, twice over: hidden
            from a screen reader, which reads the list instead. The mask fades
            the row out at both edges. */}
        <div
          ref={stage}
          aria-hidden
          // pan-y: an upright swipe still scrolls the page, a sideways one moves the row.
          // The height: the tallest card with its credentials open (384px, 368px
          // on a phone, 28 Oct 2026) and 8px. More left a gap under the row.
          className="relative h-[392px] cursor-grab touch-pan-y select-none [mask-image:linear-gradient(90deg,transparent_0,#000_7%_93%,transparent_100%)] active:cursor-grabbing max-[599px]:h-[376px] max-[599px]:[mask-image:linear-gradient(90deg,transparent_0,#000_5%_95%,transparent_100%)]"
          onPointerDown={(e) => {
            const s = slide.current;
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
              // Scaled from the top, so the credentials open downwards from a still name.
              className="group absolute left-0 top-0 w-[264px] origin-top transition-opacity duration-200 ease-linear will-change-transform max-[599px]:w-[228px]"
            >
              {/* The current cards' framing (Portrait): the clinic photos'
                  square tile with the Alleviate sign, else the portrait from
                  its top. No pointer on the photo: a mouse drag would pick
                  the image up instead. */}
              <Portrait
                d={d}
                className={`aspect-square w-full rounded-[18px] ${lift}`}
                imgClassName={`pointer-events-none transition-transform duration-[800ms] ease-smooth ${hover}:scale-[1.03]`}
                sizes="280px"
              />
              <div className="pt-4 text-center">
                <p className="font-sans text-[16px] font-bold leading-tight text-azure">{d.name}</p>
                <span aria-hidden className="mx-auto mt-2 block h-[2px] w-0 bg-teal transition-[width] duration-[450ms] ease-smooth group-data-[focus]:w-7" />
                {/* Rows from 0fr to 1fr: the credentials open to their own height. */}
                <div data-creds className={`grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-[450ms,300ms] ease-smooth ${shown}`}>
                  <div className="overflow-hidden">
                    <p className={`pt-1.5 text-[13px] leading-[1.55] ${readLight}`}>{d.quals}</p>
                    <Registration value={d.registration} className={`mt-1.5 pb-1 font-sans text-[12px] font-medium tabular-nums ${readLight}`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-content px-6">
        <p className="mt-2 text-[13px] text-muted">Each doctor&apos;s credentials show as they reach the centre</p>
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
