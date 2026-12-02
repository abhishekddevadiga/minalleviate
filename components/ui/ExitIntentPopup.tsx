"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/data/site";
import { callHref } from "@/data/conversion";
import { track } from "@/lib/track";
import { PhoneIcon } from "@/components/icons";

const STORAGE_KEY = "alleviate_exit_popup_shown";

/**
 * Exit-intent popup (Playbook: recover abandoning visitors into the Call lane).
 * Desktop: fires once per visitor when the cursor leaves the top of the
 * viewport. Shown at most once, remembered in localStorage.
 */
export default function ExitIntentPopup() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // The replicated campaign pages ship the WordPress design's own timed popup
  // (components/landing-classic/ClassicOverlays). Two interstitials competing
  // for the same visitor is worse than either alone, and that one is part of
  // the replica, so this one stands down there. The /lp/{slug}-v2/ and
  // /lp/{slug}-treatment/ pages have their own scroll popup, so it stands down there too.
  const suppressed = /^\/lp-classic|^\/lp\/.*-(v2|treatment)\/?$/.test(pathname ?? "");

  useEffect(() => {
    if (suppressed) return;
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      /* storage blocked — still show at most once per pageview */
    }

    const onMouseOut = (e: MouseEvent) => {
      // Only when the cursor exits through the top edge (towards the URL bar).
      if (e.relatedTarget || e.clientY > 0) return;
      setOpen(true);
      try {
        localStorage.setItem(STORAGE_KEY, "1");
      } catch {}
      document.removeEventListener("mouseout", onMouseOut);
    };

    document.addEventListener("mouseout", onMouseOut);
    return () => document.removeEventListener("mouseout", onMouseOut);
  }, [suppressed]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-azure/60 px-5 backdrop-blur-[2px]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-popup-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[440px] rounded-[20px] bg-white px-8 pb-9 pt-10 text-center shadow-hero max-[600px]:px-6"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-cream text-azure transition-colors hover:bg-mint"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="mx-auto mb-5 flex h-[74px] w-[74px] items-center justify-center rounded-full bg-mint-2 text-teal">
          <PhoneIcon size={32} />
        </div>

        <h2 id="exit-popup-title" className="text-[30px] font-extrabold leading-[1.15] tracking-[-.5px] text-azure max-[600px]:text-[26px]">
          Wait! Don&apos;t Leave in Pain!
        </h2>
        <p className="mt-3 text-[15.5px] leading-[1.65] text-body">
          We&apos;re just a call away from helping you live pain-free.
          <br />
          <strong className="text-ink">
            Call now for a consultation{" "}
            <a href={callHref} className="whitespace-nowrap text-teal underline-offset-2 hover:underline">
              {site.phone}
            </a>
          </strong>
        </p>

        <a
          href={callHref}
          onClick={() => track("call_click", { location: "exit_popup" })}
          className="press mt-6 inline-block rounded-[11px] bg-lime px-9 py-[14px] font-sans text-[15.5px] font-bold text-ink hover:bg-lime-hover"
        >
          Call Us Now
        </a>

        <p className="mt-4 text-[14px] font-semibold text-muted">Limited Slots Available Today</p>
      </div>
    </div>
  );
}
