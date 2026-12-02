"use client";

import { useEffect, useRef, useState } from "react";

export type TeamTab = { id: string; label: string; count: number };

/**
 * Sticky role filter for /our-team.
 *
 * The roster runs to eight role groups stacked one after another, so reaching
 * the physiotherapists meant scrolling past every specialist above them. These
 * tabs jump straight to a group and stay pinned under the nav on the way down,
 * with the current group highlighted so the strip doubles as a position
 * indicator.
 *
 * The bar sticks below the site header, whose height differs between the
 * desktop and mobile lockups — it is measured at runtime rather than hard-coded,
 * and the same measurement drives the sections' scroll-margin so an anchor jump
 * lands the heading just under the bar instead of behind it.
 */
export default function TeamTabs({ tabs }: { tabs: TeamTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  // Which ends of the strip have more tabs off-screen — drives the edge fades.
  const [edges, setEdges] = useState({ left: false, right: false });
  const barRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Publish where an anchor jump has to land — below the header and this bar —
  // so each group heading can carry a matching scroll-margin.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const publish = () =>
      document.documentElement.style.setProperty(
        "--team-tabs-offset",
        `calc(var(--site-header-h) + ${Math.round(bar.getBoundingClientRect().height)}px + 16px)`,
      );
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(bar);
    return () => {
      ro.disconnect();
      document.documentElement.style.removeProperty("--team-tabs-offset");
    };
  }, []);

  // Scroll-spy — the last group whose heading has passed under the bar wins.
  useEffect(() => {
    const onScroll = () => {
      const line = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let current = tabs[0]?.id ?? "";
      for (const t of tabs) {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= line) current = t.id;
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
  }, [tabs]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const onScroll = () =>
      setEdges({
        left: list.scrollLeft > 4,
        right: list.scrollLeft + list.clientWidth < list.scrollWidth - 4,
      });
    onScroll();
    list.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(list);
    return () => {
      list.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [tabs]);

  // Keep the active tab in view inside the strip. Scrolling the strip directly
  // rather than calling scrollIntoView, which would also nudge the page.
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!list || !el) return;
    const target = el.offsetLeft - (list.clientWidth - el.clientWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);

  return (
    <div
      ref={barRef}
      className="sticky top-[var(--site-header-h)] z-40 border-b border-card-border bg-cream/95 backdrop-blur"
    >
      <div className="relative mx-auto max-w-content px-6">
        {/* Eight roles never fit one line, so the strip scrolls — these fades
            are the only cue that there is more of it past the edge. */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-cream to-cream/0 transition-opacity ${edges.left ? "opacity-100" : "opacity-0"}`}
        />
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-cream to-cream/0 transition-opacity ${edges.right ? "opacity-100" : "opacity-0"}`}
        />
        {/* Horizontal strip: eight roles never fit a phone, and wrapping them
            would make the sticky bar three rows deep. */}
        <div
          ref={listRef}
          className="flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => {
            const on = t.id === active;
            return (
              <a
                key={t.id}
                href={`#${t.id}`}
                data-tab={t.id}
                aria-current={on ? "true" : undefined}
                className={`press whitespace-nowrap rounded-full border px-4 py-[8px] text-[13.5px] font-semibold transition-colors ${
                  on
                    ? "border-teal bg-teal text-white"
                    : "border-card-border bg-white text-azure hover:border-teal hover:text-teal"
                }`}
              >
                {t.label}
                <span className={`ml-[6px] text-[12px] font-bold ${on ? "text-mint" : "text-muted"}`}>{t.count}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
