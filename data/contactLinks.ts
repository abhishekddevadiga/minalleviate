// The Call and WhatsApp link targets, on their own.
//
// WHY its own file: two client components need them, the floating WhatsApp
// button and the exit popup, and both are on every page. They took them from
// data/conversion.ts, which also builds the lane config of every condition
// from data/conditionPages.ts. So that whole file, 82 KB of copy for ten
// condition pages, went to the browser on every route.
// A client component imports from here. data/conversion.ts re-exports these
// for everything else. Keep this file's imports small.
import { site } from "@/data/site";

// WhatsApp number, from the site settings (Sanity, or data/local/site.ts).
export const WHATSAPP_NUMBER = site.whatsappNumber;

/** Build a wa.me deep-link with a page-specific pre-filled message. */
export function whatsappHref(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const callHref = site.phoneHref;
