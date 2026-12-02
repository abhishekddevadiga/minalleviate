"use client";

import { useState } from "react";
import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import { patientTestimonials, testimonialFilters } from "@/data/testimonials";

/**
 * The quote wall with its condition filter.
 *
 * Only the filter needs to be interactive, so this is the one client component
 * on /testimonials — the page around it stays server-rendered, and every quote
 * ships in the HTML whichever pill is active, so they are all still indexable.
 *
 * "All" means all 22 here. On the live site it was a fifth bucket that happened
 * to hold six of them, which made the label a lie for the other sixteen.
 */
export default function TestimonialFilter() {
  const [active, setActive] = useState<string>("all");

  const shown =
    active === "all"
      ? patientTestimonials
      : patientTestimonials.filter((t) => t.tags.includes(active));

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter by condition">
        {testimonialFilters.map((f) => {
          const on = f.id === active;
          const count =
            f.id === "all"
              ? patientTestimonials.length
              : patientTestimonials.filter((t) => t.tags.includes(f.id)).length;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(f.id)}
              className={`press whitespace-nowrap rounded-full border px-5 py-[9px] text-[14px] font-semibold transition-colors ${
                on
                  ? "border-teal bg-teal text-white"
                  : "border-card-border bg-white text-azure hover:border-teal hover:text-teal"
              }`}
            >
              {f.label}
              <span className={`ml-[7px] text-[12.5px] font-bold ${on ? "text-mint" : "text-muted"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
        {shown.map((t) => (
          <figure
            key={t.name + t.text.slice(0, 24)}
            className="flex flex-col rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm"
          >
            <Stars size={16} color={STAR_GOLD} />
            <blockquote className="mt-4 flex-1 text-[15px] leading-[1.65] text-body">{t.text}</blockquote>
            <figcaption className="mt-5 text-[15px] font-bold text-azure">{t.name}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
