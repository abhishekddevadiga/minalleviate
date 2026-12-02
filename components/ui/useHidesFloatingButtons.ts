"use client";

import { useEffect, useRef } from "react";

/**
 * On <body> while a callback form is on screen. FloatingCall and
 * FloatingWhatsApp hide on it, with the class
 * `[body[data-callback-in-view]_&]:invisible`. Tailwind reads class names as
 * text, so the name is written out there: change the three together.
 */
const IN_VIEW_ATTR = "data-callback-in-view";

/**
 * Hides the floating call and WhatsApp buttons while the element is on screen.
 * Put the returned ref on a one-row callback form.
 *
 * Both buttons are fixed to the bottom right corner, and the form's submit
 * button is the last thing in its row: the right end of the row. As the form
 * scrolled past the corner the call pill lay over "Request Callback", and on
 * the disc disease page it did so on the first screen. The form is the ask at
 * that moment, so the buttons stand down until it has gone.
 *
 * A form that is not drawn (the bar is hidden below 900px) is never on screen,
 * so it hides nothing.
 */
export function useHidesFloatingButtons<T extends Element>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => document.body.toggleAttribute(IN_VIEW_ATTR, entry.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      document.body.removeAttribute(IN_VIEW_ATTR);
    };
  }, []);

  return ref;
}
