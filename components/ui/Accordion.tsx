"use client";

import { useState } from "react";
import type { Faq } from "@/data/conditionPages";

export default function Accordion({ items }: { items: Faq[] }) {
  // Start fully collapsed (-1) — shorter page + better SEO caching. ponytail: was 0.
  const [open, setOpen] = useState(-1);

  return (
    <div className="flex flex-col gap-[14px]">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            className="overflow-hidden rounded-[14px] border border-card-border bg-white"
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 border-none bg-transparent px-6 py-5 text-left font-sans text-[17px] font-bold text-azure"
            >
              {f.q}
              <span
                className="text-[26px] leading-none text-teal transition-transform duration-200"
                style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}
                aria-hidden
              >
                +
              </span>
            </button>
            <div
              className="overflow-hidden transition-[max-height] duration-300 ease-in-out"
              style={{ maxHeight: isOpen ? 260 : 0 }}
            >
              <p className="px-6 pb-[22px] text-[15.5px] leading-[1.7] text-body">
                {f.a}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
