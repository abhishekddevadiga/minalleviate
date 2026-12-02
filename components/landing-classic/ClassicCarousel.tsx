"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Chevron used by both carousels; replaces Swiper's icon-font `:after`. */
function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={dir === "prev" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

/**
 * A strip of N equal slides that scrolls one at a time — the Slick sliders on
 * the original (treatment steps, doctors, conditions).
 *
 * How many slides are visible is a CSS concern: `--visible` is declared per
 * variant in carousel.css and drives both the slide width and the track
 * transform, so crossing a breakpoint re-lays-out with no JS. The component
 * reads that value back for one thing only — clamping the last index, so the
 * track can't scroll past the final slide (the original sets `infinite: false`).
 */
export function TrackCarousel({
  variant,
  count,
  arrows = false,
  dots = false,
  ariaLabel,
  children,
}: {
  /** Class carrying this slider's `--visible` breakpoints, e.g. "cl-steps". */
  variant: string;
  count: number;
  arrows?: boolean;
  dots?: boolean;
  ariaLabel: string;
  children: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(1);

  useLayoutEffect(() => {
    const read = () => {
      const el = trackRef.current;
      if (!el) return;
      const v = parseFloat(getComputedStyle(el).getPropertyValue("--visible"));
      if (Number.isFinite(v) && v > 0) setVisible(v);
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  // Fractional counts (1.1, 1.5) peek at the next slide, so the last valid
  // index is driven by whole slides remaining, not by the fraction.
  const maxIndex = Math.max(0, count - Math.floor(visible));
  useEffect(() => setI((cur) => Math.min(cur, maxIndex)), [maxIndex]);

  // The variant class sits on the wrapper, not the track: it carries --gutter,
  // which the viewport (the track's parent) needs for its negative margins.
  return (
    <div className={`cl-wrap ${variant}`}>
      <div className="cl-track-viewport">
        <div
          ref={trackRef}
          className="cl-track"
          style={{ "--i": i } as React.CSSProperties}
          role="group"
          aria-label={ariaLabel}
        >
          {children}
        </div>
      </div>

      {arrows && (
        <>
          <button
            type="button"
            className="cl-arrow cl-arrow-track cl-arrow-prev"
            onClick={() => setI((v) => Math.max(0, v - 1))}
            disabled={i === 0}
            aria-label="Previous"
          >
            <Chevron dir="prev" />
          </button>
          <button
            type="button"
            className="cl-arrow cl-arrow-track cl-arrow-next"
            onClick={() => setI((v) => Math.min(maxIndex, v + 1))}
            disabled={i >= maxIndex}
            aria-label="Next"
          >
            <Chevron dir="next" />
          </button>
        </>
      )}

      {dots && (
        <div className="cl-dots">
          {Array.from({ length: maxIndex + 1 }, (_, d) => (
            <button
              key={d}
              type="button"
              onClick={() => setI(d)}
              aria-current={d === i}
              aria-label={`Go to slide ${d + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * A looping carousel that keeps the active slide centred, with its neighbours
 * spilling out either side — the Swiper sliders on the original (patient
 * testimonials, awards).
 *
 * Slides are not all the same width (the centred award is wider than the ones
 * beside it, and the active testimonial is scaled), so unlike TrackCarousel the
 * offset can't be a percentage: it is measured from the laid-out slides and
 * handed to CSS as a px var.
 *
 * Looping is done by rendering the slides three times and keeping the index in
 * the middle copy, which is what makes both neighbours real elements at every
 * position — with a single copy the first and last slide would each have one
 * empty side.
 */
export function CenteredCarousel({
  className = "",
  items,
  renderItem,
  ariaLabel,
}: {
  className?: string;
  items: unknown[];
  renderItem: (index: number, isActive: boolean) => React.ReactNode;
  ariaLabel: string;
}) {
  const n = items.length;
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  // Index into the tripled list; starts in the middle copy.
  const [pos, setPos] = useState(n);
  const [offset, setOffset] = useState(0);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const slide = track.children[pos] as HTMLElement | undefined;
    if (!slide) return;
    // Centre the active slide's midpoint in the viewport.
    const mid = slide.offsetLeft + slide.offsetWidth / 2;
    setOffset(viewport.clientWidth / 2 - mid);
  }, [pos]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    // Slide widths are in vw, and the active one animates its width, so
    // re-measure on resize and once the transition settles.
    const onResize = () => measure();
    window.addEventListener("resize", onResize);
    const t = setTimeout(measure, 320);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
    };
  }, [measure]);

  // Re-centre on the equivalent slide in the middle copy once a move has
  // finished, so the strip never runs out of slides in either direction.
  useEffect(() => {
    if (pos >= n && pos < n * 2) return;
    const t = setTimeout(() => setPos((p) => (((p % n) + n) % n) + n), 520);
    return () => clearTimeout(t);
  }, [pos, n]);

  if (!n) return null;
  const activeReal = ((pos % n) + n) % n;

  return (
    <div className={`cl-wrap ${className}`}>
      <div ref={viewportRef} className="cl-centered-viewport">
        <div
          ref={trackRef}
          className="cl-centered"
          style={{ "--offset": `${offset}px` } as React.CSSProperties}
          role="group"
          aria-label={ariaLabel}
        >
          {[0, 1, 2].flatMap((copy) =>
            items.map((_, idx) => {
              const flat = copy * n + idx;
              return (
                <div
                  key={flat}
                  className={`cl-slide${flat === pos ? " is-active" : ""}`}
                  aria-hidden={idx !== activeReal}
                >
                  {renderItem(idx, flat === pos)}
                </div>
              );
            }),
          )}
        </div>
      </div>

      <button
        type="button"
        className="cl-arrow cl-arrow-prev"
        onClick={() => setPos((p) => p - 1)}
        aria-label="Previous"
      >
        <Chevron dir="prev" />
      </button>
      <button
        type="button"
        className="cl-arrow cl-arrow-next"
        onClick={() => setPos((p) => p + 1)}
        aria-label="Next"
      >
        <Chevron dir="next" />
      </button>
    </div>
  );
}
