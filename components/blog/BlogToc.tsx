"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; label: string };

/**
 * Table of contents for a blog post, with the section currently under the
 * reader highlighted.
 *
 * Migrated posts run to 20+ sections, so the list scrolls inside its own box —
 * which means the highlight is only useful if the list follows along, hence the
 * nudge that keeps the active entry in view. The reading line is taken from the
 * bottom of the sticky header rather than the top of the viewport, since
 * anything above that line is hidden behind the nav.
 */
export default function BlogToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const header = document.getElementById("site-header");
      const line = (header?.getBoundingClientRect().bottom ?? 0) + 24;
      // Last heading to have passed the line wins; before the first one the
      // reader is still in the intro, so nothing is marked.
      let current = "";
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) current = it.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Follow the highlight, but only when it has drifted out of the visible band —
  // re-centring on every step would keep the list in constant motion.
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-toc="${active}"]`);
    if (!list || !el) return;
    const listBox = list.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    if (box.top >= listBox.top && box.bottom <= listBox.bottom) return;
    list.scrollTo({
      top: list.scrollTop + (box.top - listBox.top) - list.clientHeight / 2 + box.height / 2,
      behavior: "smooth",
    });
  }, [active]);

  return (
    <details
      open
      className="details-flex h-fit rounded-[14px] border border-card-border bg-white p-5 lg:flex lg:min-h-[260px] lg:flex-1 lg:flex-col lg:overflow-clip"
    >
      <summary className="cursor-pointer list-none text-[12px] font-bold uppercase tracking-wide text-teal [&::-webkit-details-marker]:hidden">
        On this page
      </summary>
      {/* The list scrolls inside its own box rather than stretching the card:
          20+ entries would run past the bottom of the sticky rail on desktop and
          bury the article where it stacks above the copy on a phone. */}
      <ol
        ref={listRef}
        className="rail-scroll mt-3 space-y-1 border-l border-card-border pr-2 text-[14px] text-muted max-h-[260px] lg:max-h-none lg:min-h-0 lg:flex-1"
      >
        {items.map((it) => {
          const on = it.id === active;
          return (
            <li key={it.id}>
              <a
                href={`#${it.id}`}
                data-toc={it.id}
                aria-current={on ? "location" : undefined}
                className={`-ml-px block border-l-2 py-[3px] pl-3 transition-colors ${
                  on
                    ? "border-teal font-semibold text-teal"
                    : "border-transparent hover:border-card-border hover:text-teal"
                }`}
              >
                {it.label}
              </a>
            </li>
          );
        })}
      </ol>
    </details>
  );
}
