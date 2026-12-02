"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import logoWhite from "@/public/images/logo-white.png";
// Same lockup split in two, so phones can run it horizontally. The stacked
// version is ~1.2:1, which forces a tall header; side by side it is far
// shorter and gives the hero more of the first screen.
import logoMark from "@/public/images/logo-mark-white.png";
import logoWordmark from "@/public/images/logo-wordmark-white.png";
import TopBar from "@/components/layout/TopBar";
import LaneLink from "@/components/ui/LaneLink";
import { MenuIcon } from "@/components/icons";
import MegaMenu, { MobileNav } from "@/components/layout/MegaMenu";
import type { NavNode } from "@/data/nav";
import type { LaneConfig } from "@/data/conversion";

export default function Header({
  nav,
  activeLabel,
  lanes,
  topVariant = "home",
}: {
  nav: NavNode[];
  activeLabel: string;
  lanes: LaneConfig;
  topVariant?: "home" | "condition";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  // Publish the header's own height as --site-header-h so page-level sticky
  // elements (the /our-team role tabs, the blog rails) can pin directly beneath
  // it. The height is not a constant — the lockup, the top bar and its wrapping
  // all change it across breakpoints — and every stale hard-coded offset showed
  // up as content sliding under the nav. globals.css carries a static default
  // for the pre-hydration paint; this replaces it with the measured value.
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    // The mobile dropdown renders inside this wrapper, so measuring with the
    // menu open would report a header several hundred pixels tall and shove
    // every sticky bar down the page. The last collapsed height stands until
    // it closes.
    const measure = () => {
      if (menuOpen) return;
      document.documentElement.style.setProperty(
        "--site-header-h",
        `${Math.round(el.getBoundingClientRect().height)}px`,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [menuOpen]);

  return (
    // id: page-level sticky bars (e.g. the /our-team role tabs) measure this
    // wrapper so they pin directly beneath it at any breakpoint.
    <div ref={barRef} id="site-header" className="sticky top-0 z-[60]">
      <TopBar variant={topVariant} waMessage={lanes.waMessage} page={lanes.page} />

      <header className="relative bg-teal shadow-[0_1px_0_rgba(35,70,84,.2)]">
        {/* Kept in step with LandingHeader: same padding, same logo size, so the
            bar is the same height whichever header a page renders. The stacked
            lockup used to run at h-14 with its own py-1, which made the desktop
            bar 84px and ate too much of the fold. */}
        <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-6 py-[12px] max-[900px]:py-[6px]">
          <Link href="/" className="flex items-center" aria-label="Alleviate Pain Clinic - home">
            {/* Stacked lockup from 900px up; horizontal below it. */}
            <span className="inline-flex items-center max-[900px]:hidden">
              <Image src={logoWhite} alt="Alleviate Pain Clinic" priority sizes="120px" className="block h-10 w-auto" />
            </span>
            <span className="hidden items-center gap-[9px] max-[900px]:inline-flex">
              <Image src={logoMark} alt="" aria-hidden priority sizes="36px" className="block h-8 w-auto" />
              <Image src={logoWordmark} alt="Alleviate Pain Clinic" priority sizes="100px" className="block h-[15px] w-auto" />
            </span>
          </Link>

          <MegaMenu nav={nav} activeLabel={activeLabel} />


          <LaneLink
            lane="book"
            href={lanes.bookHref}
            location="header"
            page={lanes.page}
            className="press rounded-[10px] bg-lime px-5 py-[9px] font-sans text-[14.5px] font-bold text-ink hover:bg-lime-hover max-[900px]:hidden"
          >
            Book Consultation
          </LaneLink>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={menuOpen}
            className="hidden cursor-pointer items-center justify-center border-0 bg-transparent p-[6px] text-white max-[900px]:inline-flex"
          >
            <MenuIcon size={28} />
          </button>
        </div>

        {menuOpen && (
          <div className="flex max-h-[calc(100vh-140px)] flex-col overflow-y-auto border-t border-white/20 bg-teal px-6 pb-[18px] pt-[6px]">
            <MobileNav nav={nav} activeLabel={activeLabel} onNavigate={() => setMenuOpen(false)} />
            <LaneLink
              lane="book"
              href={lanes.bookHref}
              location="mobile_menu"
              page={lanes.page}
              className="mt-[14px] rounded-[10px] bg-lime px-5 py-[14px] text-center text-[15px] font-bold text-ink"
            >
              Book Consultation
            </LaneLink>
          </div>
        )}
      </header>
    </div>
  );
}
