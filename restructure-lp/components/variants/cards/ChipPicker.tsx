"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { focusRing, ProgressFill, reducedMotion, useAutoAdvance } from "./Carousel3D";

/** The front chip falling out of the row and coming back at its end, ms. */
const DROP_MS = 650;
/** The other chips moving up one place, ms. */
const SHIFT_MS = 450;
/** `ease-smooth` of tailwind.config.ts, for the animations written in script. */
const EASE = "cubic-bezier(.22,.61,.36,1)";
/** How far the front chip falls as it fades out, px. */
const DROP_PX = 22;
/** The card swiping out and the next one swiping in, ms. */
const SLIDE_MS = 450;
/**
 * The space between the leaving card and the coming one, px: the page's side
 * padding, so the leaving card is wholly off a phone screen when it goes.
 */
const SLIDE_GAP_PX = 24;
/** How far a card must be swiped sideways to change, px. */
const SWIPE_PX = 48;
/** Below this the finger only tapped, px. */
const TAP_SLOP_PX = 8;

/**
 * A row of names over one card: a tap on a name shows its card. The
 * conditions and the treatments use it with text chips, the doctors with
 * round faces (`chip`).
 *
 * It moves by itself (`useAutoAdvance`), and the chosen chip fills over the
 * wait, so the reader sees the next card coming. The card swipes out to the
 * left and the next one comes in from the right, side by side and both
 * whole: a cross-fade showed a faint ghost of two cards half way, which read
 * as broken (live QA of 27 Oct 2026). A swipe on the card does the same by hand.
 *
 * `queue` (the text chips): the row is a queue. The chosen chip is always the
 * first; when the next one is chosen, the front chip drops out of the row and
 * comes back at its end, and the others move up one place. Without it (the
 * faces) the row stays in order, as a phone draws stories.
 *
 * On a phone the row is one line that swipes sideways, so the names never
 * take more than one line of the page. From 601px they wrap, centred.
 */
export default function ChipPicker<T>({
  items,
  label,
  name,
  chip,
  queue = !chip,
  children,
}: {
  items: T[];
  /** What the row of chips picks, read out for the group. */
  label: string;
  /** The text of a chip, and the read-out name of a drawn one. */
  name: (item: T) => string;
  /** Draws a chip's face; `since` is the auto-advance wait, for a progress ring. A text pill when unset. */
  chip?: (item: T, selected: boolean, since: number | null) => ReactNode;
  queue?: boolean;
  /** Draws a card; `pick` shows another one, for a link to it inside the card. */
  children: (item: T, i: number, pick: (i: number) => void) => ReactNode;
}) {
  const n = items.length;
  const [sel, setSel] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const chips = useRef(new Map<number, HTMLButtonElement>());
  const cards = useRef(new Map<number, HTMLDivElement>());
  // The card that leaves on a change, and the side the next one comes from (1: the right).
  const leaving = useRef<{ from: number; dir: number } | null>(null);
  // Where each chip was before a change, for the animation to start from.
  const before = useRef<{ from: number; rects: Map<number, DOMRect> } | null>(null);
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);

  // `dir`: forward unless said; in a queue every pick is forward, in the faces
  // a face to the left is back. The auto step and a swipe say it themselves.
  const pick = (i: number, dir = queue || i > sel ? 1 : -1) => {
    if (i === sel) return;
    if (!reducedMotion()) {
      leaving.current = { from: sel, dir };
      if (queue) before.current = { from: sel, rects: new Map([...chips.current].map(([k, el]) => [k, el.getBoundingClientRect()])) };
    }
    setSel(i);
  };
  const { since } = useAutoAdvance(root, () => pick((sel + 1) % n, 1));

  // The order the chips are drawn in: from the chosen one round, in a queue.
  const order = items.map((_, k) => (queue ? (sel + k) % n : k));

  useLayoutEffect(() => {
    const r = row.current;
    if (!r) return;
    // The chosen chip into the row's view. Sideways only: scrollIntoView
    // scrolls the page too, and an auto step must never move the page.
    const el = chips.current.get(sel);
    if (queue) r.scrollLeft = 0;
    else if (el) r.scrollTo({ left: el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2, behavior: reducedMotion() ? "instant" : "smooth" });

    const go = leaving.current;
    leaving.current = null;
    if (go) {
      const off = (side: number) => `translateX(calc(${side} * (100% + ${SLIDE_GAP_PX}px)))`;
      const timing = { duration: SLIDE_MS, easing: EASE };
      cards.current.get(sel)?.animate([{ transform: off(go.dir) }, { transform: "none" }], timing);
      // The leaving card is `invisible` already: held visible until it is out.
      cards.current.get(go.from)?.animate(
        [
          { transform: "none", visibility: "visible" },
          { transform: off(-go.dir), visibility: "visible" },
        ],
        timing,
      );
    }

    const b = before.current;
    before.current = null;
    if (!b) return;
    const posOf = (k: number, front: number) => (k - front + n) % n;
    for (const [k, c] of chips.current) {
      const was = b.rects.get(k);
      if (!was) continue;
      const now = c.getBoundingClientRect();
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      const from = `translate(${dx}px, ${dy}px)`;
      // A chip that goes more than half way round the row (the front chip,
      // to the end) drops out and comes back where it now is, instead of
      // sliding over the others.
      if (Math.abs(posOf(k, sel) - posOf(k, b.from)) > n / 2) {
        c.animate(
          [
            { transform: from, opacity: 1 },
            { transform: `translate(${dx}px, ${dy + DROP_PX}px)`, opacity: 0, offset: 0.45 },
            { transform: `translate(0, ${-DROP_PX / 2}px)`, opacity: 0, offset: 0.55 },
            { transform: "none", opacity: 1 },
          ],
          { duration: DROP_MS, easing: EASE },
        );
      } else if (dx || dy) {
        c.animate([{ transform: from }, { transform: "none" }], { duration: SHIFT_MS, easing: EASE });
      }
    }
  }, [sel, n, queue]);

  return (
    <div ref={root}>
      <div
        ref={row}
        role="group"
        aria-label={label}
        className={`relative -mx-6 flex overflow-x-auto px-6 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[601px]:flex-wrap min-[601px]:justify-center ${
          chip ? "gap-3 min-[901px]:gap-5" : "gap-2 min-[901px]:gap-3"
        }`}
      >
        {order.map((i) => {
          const item = items[i];
          const selected = i === sel;
          return (
            <button
              key={i}
              ref={(el) => {
                if (el) chips.current.set(i, el);
                else chips.current.delete(i);
              }}
              type="button"
              aria-pressed={selected}
              aria-label={chip ? name(item) : undefined}
              onClick={() => pick(i)}
              className={
                chip
                  ? `shrink-0 cursor-pointer rounded-[14px] border-0 bg-transparent p-0 ${focusRing}`
                  : // No colour transition: `.press` faded the background
                    // only, so for 0.2 s the new chip was white text on white
                    // (live QA, 27 Oct 2026). The colours swap at once.
                    `relative min-h-[40px] shrink-0 cursor-pointer overflow-hidden whitespace-nowrap rounded-full border px-4 font-sans text-[14px] font-bold transition-transform duration-150 active:scale-95 min-[901px]:min-h-[46px] min-[901px]:px-5 min-[901px]:text-[15px] ${focusRing} ${
                      selected ? "border-azure bg-azure text-white" : "border-teal/45 bg-white text-azure hover:border-teal"
                    }`
              }
            >
              {chip ? (
                chip(item, selected, selected ? since : null)
              ) : (
                <>
                  {/* The fill of the wait for the next card, under the name. */}
                  {selected && <ProgressFill since={since} className="bg-teal" />}
                  <span className="relative">{name(item)}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      {/* Every card in one grid cell, only the chosen one visible: the band is
          as tall as its tallest card, so a change never moves the page under
          the reader's thumb. `invisible` also takes the others out of the tab
          order and the screen reader. Each card fills the cell (the grid
          stretches it), so a card with less text has a taller picture, not
          an empty band. */}
      <div
        className="mt-5 grid touch-pan-y min-[901px]:mt-7"
        // A finger only: a mouse drag over the card selects its text.
        onPointerDown={(e) => {
          swipe.current = e.pointerType === "touch" ? { x: e.clientX, moved: false } : null;
        }}
        onPointerMove={(e) => {
          if (swipe.current && Math.abs(e.clientX - swipe.current.x) > TAP_SLOP_PX) swipe.current.moved = true;
        }}
        onPointerUp={(e) => {
          const s = swipe.current;
          if (!s) return;
          const d = e.clientX - s.x;
          if (Math.abs(d) > SWIPE_PX) pick((sel + (d < 0 ? 1 : n - 1)) % n, d < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          swipe.current = null;
        }}
        // A swipe that ends on a link is not a tap on it.
        onClickCapture={(e) => {
          if (!swipe.current?.moved) return;
          swipe.current = null;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            ref={(el) => {
              if (el) cards.current.set(i, el);
              else cards.current.delete(i);
            }}
            className={`grid [grid-area:1/1] ${i === sel ? "visible" : "invisible"}`}
          >
            {children(item, i, pick)}
          </div>
        ))}
      </div>
    </div>
  );
}
