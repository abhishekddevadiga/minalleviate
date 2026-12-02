"use client";

import { useEffect, useRef } from "react";

/** What Tab can land on inside a dialog. The honeypot is `tabindex="-1"`. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]';

/**
 * The keyboard behaviour of a modal dialog, for every overlay on the site: the
 * callback form, the video player, the exit popup. Put the returned ref on the
 * element with `role="dialog"`, and give that element `tabIndex={-1}`.
 *
 * While `open`:
 *   - Focus moves into the dialog. It was left on the page behind, so a
 *     keyboard user tabbed through fourteen links they could not see.
 *     It goes to the dialog itself, not to the first field: a field that takes
 *     focus opens the phone keyboard, and one dialog opens without being asked.
 *   - Tab and Shift+Tab stay inside it.
 *   - Escape calls `onClose`.
 *   - The page behind does not scroll.
 * On close, focus goes back to where it was: the button that opened it.
 */
export function useModalDialog<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  // The latest callback, so a caller's inline arrow does not restart the effect
  // (which would move the focus back to the dialog on every render).
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;

    const opener = document.activeElement as HTMLElement | null;
    dialog.focus({ preventScroll: true });

    const stops = () =>
      [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.tabIndex >= 0 && el.getClientRects().length > 0,
      );

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close.current();
      if (e.key !== "Tab") return;
      const all = stops();
      const first = all[0];
      const last = all[all.length - 1];
      const at = document.activeElement;
      // Wrap at either end. From the dialog itself, Shift+Tab goes to the end.
      if (e.shiftKey ? at === first || at === dialog : at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    // A video is an iframe: its own Tab presses never reach this document, and
    // the focus comes out of it onto the page. Bring it back. Not from another
    // dialog: two open at once would pull the focus back and forth for ever.
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as Element;
      if (!dialog.contains(target) && !target.closest?.('[role="dialog"]')) dialog.focus({ preventScroll: true });
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return ref;
}
