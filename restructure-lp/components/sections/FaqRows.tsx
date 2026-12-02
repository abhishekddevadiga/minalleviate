"use client";

import { useId, useState } from "react";
import type { Faq } from "@/restructure-lp/data/conditionPages";

/**
 * The FAQ accordion as separate white cards on the cream band, from the
 * client's mock-up. One question open at a time.
 *
 * The answer opens on a 0fr → 1fr grid row rather than a max-height, so a long
 * answer on a narrow phone is never cut at an arbitrary pixel height.
 */
export default function FaqRows({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState(-1);
  const base = useId();

  return (
    <div className="flex flex-col gap-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        const panel = `${base}-${i}`;
        return (
          <div key={i} className="rounded-[14px] border border-card-border bg-white shadow-card-sm">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              aria-controls={panel}
              className="flex w-full cursor-pointer items-center justify-between gap-5 rounded-[14px] border-none bg-transparent px-6 py-5 text-left font-sans text-[16px] font-medium text-azure max-[600px]:px-5 max-[600px]:py-[18px] max-[600px]:text-[15.5px]"
            >
              {f.q}
              <span
                className="shrink-0 text-[26px] font-light leading-none text-teal transition-transform duration-200 motion-reduce:transition-none"
                style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
                aria-hidden
              >
                +
              </span>
            </button>
            <div
              id={panel}
              className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <p className="px-6 pb-5 pr-12 text-[15px] leading-[1.75] text-body max-[600px]:px-5 max-[600px]:pr-5">
                  {f.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
