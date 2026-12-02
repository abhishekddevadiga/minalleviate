"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import BookingForm from "@/components/ui/BookingForm";
import { useModalDialog } from "@/components/ui/useModalDialog";
import { track } from "@/lib/track";

/** So a visitor who closes it is not asked again on the next section. */
const SEEN_KEY = "v2-awards-popup-seen";

/** How long the band stays in view before the dialog opens. A smooth
 * scroll across the page passes a band in well under this. */
const DWELL_MS = 800;

/**
 * Wraps a section and opens the callback form once, the first time that
 * section comes into view.
 *
 * It wraps the awards band on purpose. By then the page has made its case —
 * the treatments, the comparison, the doctors — and the band itself is the
 * clinic being recognised by somebody else, which is the last thing a visitor
 * needs before being asked. Every other CTA on the page waits to be clicked;
 * this is the one that asks first, so it asks once.
 *
 * Once means once per tab, not once per scroll: it is recorded in
 * sessionStorage before the dialog opens, so scrolling back up and down again
 * — or closing it and carrying on — does not bring it back. A fresh visit
 * gets it again, which is the point of sessionStorage rather than a cookie.
 *
 * `children` is passed straight through, so the section inside stays whatever
 * it was — a server component included. This adds the observer and the
 * dialog; it does not take ownership of what it wraps.
 */
export default function ScrollBookingPopup({
  concernDefault,
  location = "awards_scroll",
  children,
}: {
  concernDefault: string;
  /** Where the popup fired, for analytics. */
  location?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    // A tab that has already been asked never installs the observer at all.
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      // Private mode, blocked storage: the observer still runs, and the
      // dialog opens at most once per page load because it disconnects below.
    }

    // The band has to stay in view for a moment. A smooth scroll that only
    // passes over it, such as the hero's rating link down to the clinic band,
    // must not open the dialog over the place the visitor asked to see.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fire = () => {
      io.disconnect();
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* nothing to do — see above */
      }
      // Not `book_click`: nobody clicked. On a landing page that event
      // goes to Google Ads, and one sent by scrolling would count a
      // visitor who only read the page as one who asked to book.
      track("book_popup_shown", { location, page: window.location.pathname });
      setOpen(true);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry.isIntersecting) timer = setTimeout(fire, DWELL_MS);
      },
      // A quarter of the band, so it fires when the section is being looked
      // at rather than when its top edge clips the fold.
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [location]);

  const dialog = useModalDialog<HTMLDivElement>(open, () => setOpen(false));

  return (
    <div ref={anchor}>
      {children}

      {open &&
        // In <body>, not here: the button can sit in a card that is transformed
        // (hover-lift) and clips its overflow. A transformed ancestor becomes
        // the containing block of a `fixed` child, so the overlay drew inside
        // the card, cut off, instead of over the viewport.
        createPortal(
        <div
          ref={dialog}
          tabIndex={-1}
          className="fixed inset-0 z-[90] overflow-y-auto bg-azure/70 outline-none backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Request a callback"
        >
          <div className="flex min-h-full items-center justify-center p-5">
            <div className="relative w-full max-w-[560px]" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute -right-2 -top-2 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-azure shadow-lg transition-colors hover:bg-cream"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
              <BookingForm concernDefault={concernDefault} />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
