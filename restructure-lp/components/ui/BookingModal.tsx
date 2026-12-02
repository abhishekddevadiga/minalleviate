"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import BookingForm from "@/restructure-lp/components/ui/BookingForm";
import { useModalDialog } from "@/restructure-lp/components/ui/useModalDialog";
import { track } from "@/restructure-lp/lib/track";

/**
 * A CTA button that opens the short callback form in a centered modal, so the
 * hero can lead with imagery instead of an inline form.
 */
export default function BookingModal({
  concernDefault,
  className = "",
  location = "book_modal",
  page,
  children,
}: {
  concernDefault: string;
  className?: string;
  /** Where the CTA lives, for analytics. */
  location?: string;
  /**
   * The page's tracking key, where it has one its links already report under
   * (`lanes.page`). Left out, the page is the URL path.
   */
  page?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const openModal = () => {
    track("book_click", { location, page: page ?? window.location.pathname });
    setOpen(true);
  };

  const dialog = useModalDialog<HTMLDivElement>(open, () => setOpen(false));

  return (
    <>
      <button type="button" onClick={openModal} className={className}>
        {children}
      </button>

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
    </>
  );
}
