"use client";

import { useEffect, useRef, useState } from "react";
import type { DiagnosisStep } from "@/restructure-lp/data/conditionPages";

/**
 * The five diagnosis steps as one path rather than five loose columns.
 *
 * A rule runs through the numbered discs and each step lights up as it is
 * scrolled to: they sit at 40% until then, so what is still ahead reads as
 * ahead.
 *
 * The five sit on one line, so they cross into view together and an observer
 * alone would light the whole row at once. A transition-delay per index is
 * what actually makes it travel left to right, connector following disc: 350ms
 * between steps and a 700ms fade, so the whole path takes about 2.1s. Faster
 * than that and the eye cannot follow the line from one number to the next.
 *
 * Below 900px the row becomes a column and the path turns with it: the rule
 * runs down a left gutter and the copy is indented beside the disc rather than
 * sitting under it. A vertical line down a full-width column would be a line
 * drawn through the text.
 *
 * Hovering a step brings it to full strength whatever the scroll has done —
 * a visitor pointing at step 4 is reading step 4.
 *
 * The server HTML has every step lit. The steps are dimmed only once this has
 * mounted, and never for `prefers-reduced-motion`: the reveal is decoration,
 * and the content is the same either way. So without JavaScript, and with
 * reduced motion, the row is fully lit and nothing fades. It used to start
 * dim: with no script the five steps stayed at 40%, and with reduced motion
 * they still faded in one after another.
 */
export default function DiagnosisPath({ steps }: { steps: DiagnosisStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState<number>(steps.length - 1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLit(-1);

    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.step);
          // Only ever move forward: scrolling back up should not unlight the
          // path behind you.
          setLit((prev) => (i > prev ? i : prev));
          io.unobserve(e.target);
        }
      },
      // Fires once a step is properly on screen rather than at the very edge,
      // so the lighting tracks reading position, not the viewport boundary.
      { rootMargin: "0px 0px -25% 0px", threshold: 0.4 },
    );

    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <ol
      ref={ref}
      // Stacked, the spacing is the steps' own bottom padding rather than a
      // grid gap, so a connector can run from its disc to the next one as a
      // simple percentage of its own height.
      className="relative mt-10 grid grid-cols-5 max-[600px]:mt-8 gap-7 max-[900px]:grid-cols-1 max-[900px]:gap-0"
    >
      {steps.map((s, i) => {
        const on = i <= lit;
        return (
          <li
            key={s.num}
            data-step={i}
            style={{ transitionDelay: on ? `${i * 350}ms` : "0ms" }}
            className={`group relative transition-opacity duration-700 hover:!opacity-100 hover:!delay-0 ${
              on ? "opacity-100" : "opacity-40"
            } max-[900px]:grid max-[900px]:grid-cols-[40px_1fr] max-[900px]:gap-x-4 max-[900px]:pb-9 max-[900px]:last:pb-0`}
          >
            {/* The connector to the next step, drawn twice for the two
                layouts: across the gap to the right of the disc in a row, and
                down the gutter beneath it in a column. Each is sized to land
                exactly on the next disc — the horizontal one spans the rest of
                its column plus the 28px grid gap, the vertical one the rest of
                its own height, which is where the next disc starts once the
                spacing is this step's padding rather than a gap. */}
            {i < steps.length - 1 && (
              <>
                <span
                  aria-hidden
                  className={`absolute left-[44px] top-[20px] h-px origin-left bg-teal/45 transition-transform duration-700 ease-smooth max-[900px]:hidden ${
                    on ? "scale-x-100" : "scale-x-0"
                  }`}
                  style={{
                    width: "calc(100% - 44px + 28px)",
                    // Half a step behind its own disc, so the line is drawn
                    // towards the next number rather than arriving with it.
                    transitionDelay: on ? `${i * 350 + 175}ms` : "0ms",
                  }}
                />
                <span
                  aria-hidden
                  className={`absolute left-[19px] top-[48px] hidden w-px origin-top bg-teal/45 transition-transform duration-700 ease-smooth max-[900px]:block ${
                    on ? "scale-y-100" : "scale-y-0"
                  }`}
                  style={{
                    height: "calc(100% - 48px)",
                    transitionDelay: on ? `${i * 350 + 175}ms` : "0ms",
                  }}
                />
              </>
            )}

            <span
              style={{ transitionDelay: on ? `${i * 350}ms` : "0ms" }}
              className={`relative flex h-[40px] w-[40px] items-center justify-center rounded-full font-sans text-[14px] font-bold transition-colors duration-700 group-hover:!delay-0 max-[900px]:col-start-1 max-[900px]:row-start-1 ${
                on ? "bg-teal text-white" : "bg-mint text-teal"
              } group-hover:bg-teal group-hover:text-white`}
            >
              {s.num}
            </span>
            <h3 className="mt-[18px] font-sans text-[16.5px] font-bold text-azure max-[900px]:col-start-2 max-[900px]:row-start-1 max-[900px]:mt-[9px]">
              {s.title}
            </h3>
            <p className="mt-[10px] text-[14.5px] leading-[1.65] text-muted max-[900px]:col-start-2 max-[900px]:row-start-2 max-[900px]:mt-2">
              {s.text}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
