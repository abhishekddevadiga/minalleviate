// Lightweight analytics dispatch. No-ops until GA4 (gtag) or a dataLayer is
// present, so CTAs are instrumented now and start reporting the moment
// NEXT_PUBLIC_GA_ID is set (see app/layout.tsx). Playbook §9.1: track call
// clicks, WhatsApp clicks, and booking starts across every lane.

type LaneEvent =
  | "call_click"
  | "whatsapp_click"
  | "book_click"
  // The callback form that opens by itself (ScrollBookingPopup). Not a click.
  | "book_popup_shown"
  | "routing_start"
  | "routing_step"
  | "routing_complete"
  | "book_completed";

type Params = {
  /** Where on the page the CTA lives, e.g. "hero", "sticky_bar", "final_cta". */
  location?: string;
  /** Page/condition context, e.g. "home", "knee-pain". */
  page?: string;
  [key: string]: unknown;
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function track(event: LaneEvent, params: Params = {}): void {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event, ...params });
    }
  } catch {
    /* never let analytics break a click */
  }
}
