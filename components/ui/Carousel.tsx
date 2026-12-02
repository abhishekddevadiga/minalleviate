"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";

type Variant = "light" | "dark";

type CarouselProps = {
  children: ReactNode;
  /** Pixel distance the track scrolls per arrow click (card width + gap). */
  step: number;
  /** Kept for call-site compatibility; native scrolling handles bounds now. */
  visible?: number;
  /** Flex gap between cards, px. */
  gap: number;
  variant?: Variant;
  arrowSize?: number;
  /** Horizontal inset of the arrow buttons from the edges, px. */
  arrowInset?: number;
  /** Vertical anchor of the arrow buttons. */
  arrowTop?: string;
  ariaLabel?: string;
};

export default function Carousel({
  children,
  step,
  gap,
  variant = "light",
  arrowSize = 50,
  arrowInset = 14,
  arrowTop = "50%",
  ariaLabel = "carousel",
}: CarouselProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 1);
  };

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const go = (dir: number) =>
    ref.current?.scrollBy({ left: dir * step, behavior: "smooth" });

  // Solid, high-contrast arrows — the primary control. Trackpad/touch still
  // scroll natively; there is no click-drag (it fought image/text selection).
  const btnBase =
    "press absolute z-[6] flex items-center justify-center rounded-full cursor-pointer -translate-y-1/2 transition-transform duration-150 hover:scale-110 disabled:opacity-0 disabled:pointer-events-none";
  const btnVariant =
    variant === "dark"
      ? "bg-white text-azure shadow-[0_10px_26px_rgba(0,0,0,.4)] hover:bg-cream"
      : "bg-azure text-white shadow-[0_10px_26px_rgba(35,70,84,.35)] hover:bg-[#16303a]";

  return (
    <div className="relative" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={() => go(-1)}
        disabled={atStart}
        aria-label="Previous"
        className={`${btnBase} ${btnVariant}`}
        style={{ left: -arrowInset, top: arrowTop, width: arrowSize, height: arrowSize }}
      >
        <ChevronLeft size={22} strokeWidth={2.6} />
      </button>

      <div
        ref={ref}
        onScroll={update}
        onDragStart={(e) => e.preventDefault()}
        className="flex overflow-x-auto overflow-y-hidden py-[6px] px-[2px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ gap }}
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => go(1)}
        disabled={atEnd}
        aria-label="Next"
        className={`${btnBase} ${btnVariant}`}
        style={{ right: -arrowInset, top: arrowTop, width: arrowSize, height: arrowSize }}
      >
        <ChevronRight size={22} strokeWidth={2.6} />
      </button>
    </div>
  );
}
