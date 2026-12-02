"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { NavNode } from "@/data/nav";

function ChevronDown({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ChevronRight({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

/**
 * One header item and, when it has children, its dropdown.
 *
 * Two levels deep where the data goes that deep: the panel lists the sections
 * on the left, and hovering (or focusing) a section reveals its pages on the
 * right. Everything at every level is a real link, so a section is still
 * reachable in one click — the third column is an extra, not a gate.
 */
function NavItem({ item, active }: { item: NavNode; active: boolean }) {
  const [open, setOpen] = useState(false);
  const [subLabel, setSubLabel] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A small close delay keeps the panel alive while the pointer crosses the gap
  // between the trigger and the panel, and between the two columns.
  const openNow = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => { setOpen(false); setSubLabel(null); }, 120);
  };

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); setSubLabel(null); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const sections = item.children ?? [];
  const activeSection = sections.find((s) => s.label === subLabel) ?? null;
  const pages = activeSection?.children ?? [];
  // The injections hub has 20 procedures; a single column would run off-screen.
  const twoCol = pages.length > 9;

  if (!sections.length) {
    return (
      <Link
        href={item.href}
        className={`inline-flex items-center py-2 ${active ? "text-lime" : "transition-colors hover:text-lime"}`}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div
      ref={wrap}
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onFocusCapture={openNow}
      onBlurCapture={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) closeSoon(); }}
    >
      <Link
        href={item.href}
        aria-expanded={open}
        className={`inline-flex items-center gap-[6px] py-2 ${active ? "text-lime" : "transition-colors hover:text-lime"}`}
      >
        {item.label}
        <span className={`opacity-80 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <ChevronDown />
        </span>
      </Link>

      {open && (
        <div className="absolute left-0 top-full z-50 pt-2">
          <div className="flex overflow-hidden rounded-[14px] border border-card-border bg-white shadow-card-hover">
            {/* Sections */}
            <ul className="max-h-[70vh] w-[268px] shrink-0 overflow-y-auto py-[10px]">
              {sections.map((s) => {
                const isOn = s.label === subLabel;
                return (
                  <li key={s.label}>
                    <Link
                      href={s.href}
                      onMouseEnter={() => setSubLabel(s.label)}
                      onFocus={() => setSubLabel(s.label)}
                      className={`flex items-center justify-between gap-3 px-5 py-[9px] text-[14.5px] font-semibold transition-colors ${
                        isOn ? "bg-mint text-teal" : "text-azure hover:bg-mint hover:text-teal"
                      }`}
                    >
                      <span>{s.label}</span>
                      {s.children?.length ? (
                        <span className={isOn ? "text-teal" : "text-muted"}><ChevronRight /></span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Pages inside the hovered section */}
            {pages.length > 0 && (
              <div className="max-h-[70vh] overflow-y-auto border-l border-card-border bg-cream py-[10px]">
                <div className="px-5 pb-2 pt-1 font-sans text-[11px] font-bold uppercase tracking-[1.6px] text-teal">
                  {activeSection?.label}
                </div>
                <ul className={twoCol ? "grid w-[520px] grid-cols-2" : "w-[280px]"}>
                  {pages.map((g) => (
                    <li key={g.href}>
                      <Link
                        href={g.href}
                        className="block px-5 py-[8px] text-[14px] leading-[1.35] text-body transition-colors hover:text-teal"
                      >
                        {g.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Desktop header navigation. */
export default function MegaMenu({ nav, activeLabel }: { nav: NavNode[]; activeLabel: string }) {
  return (
    <nav className="flex items-center gap-6 text-[15px] font-semibold text-white max-[1100px]:gap-4 max-[1100px]:text-[14px] max-[900px]:hidden">
      {nav.map((item) => (
        <NavItem key={item.label} item={item} active={item.label === activeLabel} />
      ))}
    </nav>
  );
}

/**
 * Mobile navigation — the same tree as nested accordions. Sections that have
 * pages get a second level; everything else is a plain link.
 */
export function MobileNav({
  nav,
  activeLabel,
  onNavigate,
}: {
  nav: NavNode[];
  activeLabel: string;
  onNavigate: () => void;
}) {
  return (
    <>
      {nav.map((item, i) => {
        const border = i > 0 ? "border-t border-white/[.14]" : "";
        const color = item.label === activeLabel ? "text-lime" : "text-white";
        if (!item.children?.length) {
          return (
            <Link key={item.label} href={item.href} onClick={onNavigate} className={`py-[13px] text-[16px] font-semibold ${color} ${border}`}>
              {item.label}
            </Link>
          );
        }
        return (
          <details key={item.label} className={`group ${border}`}>
            <summary className={`flex cursor-pointer list-none items-center justify-between py-[13px] text-[16px] font-semibold ${color} [&::-webkit-details-marker]:hidden`}>
              {item.label}
              <span className="opacity-80 transition-transform duration-200 group-open:rotate-180"><ChevronDown size={16} /></span>
            </summary>
            <div className="flex flex-col pb-2 pl-3">
              <Link href={item.href} onClick={onNavigate} className="py-[9px] text-[14px] font-semibold text-lime/90">
                All {item.label.toLowerCase()}
              </Link>
              {item.children.map((s) =>
                s.children?.length ? (
                  <details key={s.label} className="group/sub">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-[9px] text-[15px] font-medium text-white/85 [&::-webkit-details-marker]:hidden">
                      {s.label}
                      <span className="opacity-70 transition-transform duration-200 group-open/sub:rotate-180"><ChevronDown size={14} /></span>
                    </summary>
                    <div className="flex flex-col border-l border-white/15 pb-2 pl-3">
                      <Link href={s.href} onClick={onNavigate} className="py-[7px] text-[13.5px] font-semibold text-lime/80">
                        {s.label} overview
                      </Link>
                      {s.children.map((g) => (
                        <Link key={g.href} href={g.href} onClick={onNavigate} className="py-[7px] text-[13.5px] leading-[1.4] text-white/75">
                          {g.label}
                        </Link>
                      ))}
                    </div>
                  </details>
                ) : (
                  <Link key={s.href} href={s.href} onClick={onNavigate} className="py-[9px] text-[15px] font-medium text-white/85">
                    {s.label}
                  </Link>
                ),
              )}
            </div>
          </details>
        );
      })}
    </>
  );
}
