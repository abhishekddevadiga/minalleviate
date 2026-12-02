"use client";

import { useEffect, useState, type FormEvent } from "react";
import { site } from "@/restructure-lp/data/site";
import { concernOptions } from "@/restructure-lp/data/concernOptions";
import { getAttribution } from "@/restructure-lp/lib/attribution";
import { track } from "@/restructure-lp/lib/track";
import { hashedUserData } from "@/restructure-lp/lib/enhancedConversions";
import { parsePhoneInput, toNationalNumber, dialCodeFor, DEFAULT_DIAL } from "@/restructure-lp/data/dialCodes";

/** Today on the visitor's own device, as the YYYY-MM-DD an <input type="date"> wants. */
export const deviceToday = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export type BookingLeadState = {
  name: string;
  dialCode: string;
  phone: string;
  email: string;
  branch: string;
  concern: string;
  date: string;
  /** Honeypot — bots fill it, humans don't. */
  company: string;
};

/**
 * The lead-capture form's state, validation shape and submission.
 *
 * Extracted from BookingForm so the redesigned inner pages can render their own
 * markup over the same behaviour. This is the money path — the /api/book call,
 * the attribution payload, the Enhanced Conversions hashing and the thank-you
 * redirect — and a second hand-copied version of it would drift the first time
 * the API contract moves. Every form on the site submits through here.
 */
export function useBookingLead({
  concernDefault,
  branchDefault,
  source = "quick_callback_form",
  page = "condition",
}: {
  concernDefault: string;
  branchDefault?: string;
  /** Distinguishes the inline bar from the popup in the booking records. */
  source?: string;
  /** Analytics page bucket for the `book_completed` event. */
  page?: string;
}) {
  const concerns = [concernDefault, ...concernOptions.filter((c) => c !== concernDefault)];

  const blank = (): BookingLeadState => ({
    name: "",
    dialCode: DEFAULT_DIAL,
    phone: "",
    email: "",
    branch: branchDefault && site.clinicList.includes(branchDefault) ? branchDefault : site.clinicList[0],
    concern: concernDefault,
    date: "",
    company: "",
  });
  const [form, setForm] = useState<BookingLeadState>(blank);
  /**
   * No "sent" state. Success goes straight to /thank-you/, and a thank-you
   * message in the form as well showed the visitor two confirmations: the
   * form's own while the next page loaded, then the page. The button stays on
   * "Sending…" until the browser leaves.
   */
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  /** Server's own reason, when it gave one — e.g. a past preferred date. */
  const [errorMsg, setErrorMsg] = useState("");

  /**
   * Earliest selectable appointment date. Set on mount rather than during
   * render: every page carrying this form is statically prerendered, so a value
   * computed on the server would bake the BUILD date into the HTML and let the
   * past re-open by one more day for every day the deploy stays live. Empty on
   * the server keeps the markup identical across hydration.
   */
  const [minDate, setMinDate] = useState("");
  useEffect(() => setMinDate(deviceToday()), []);

  /**
   * Back from /thank-you/ can restore this page from the browser's
   * back-forward cache exactly as it was left: button stuck on "Sending…",
   * the submitted details still filled in. Start over with an empty form, so
   * the same lead is not one tap from being sent twice.
   */
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      setStatus("idle");
      setForm(blank());
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { digits } = dialCodeFor(form.dialCode);
  const minDigits = Math.min(...digits);
  const maxDigits = Math.max(...digits);
  const digitsHint = minDigits === maxDigits ? `${maxDigits}` : `${minDigits}-${maxDigits}`;

  const set = (k: keyof BookingLeadState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  // Every day can be booked, Sundays too (the client, 2 Nov 2026).
  const setDate = set("date");

  /** Switching IN -> SG must trim 10 digits to 8, so the number is re-clamped. */
  const setDialCode = (code: string) =>
    setForm((f) => ({ ...f, dialCode: code, phone: toNationalNumber(f.phone, code) }));

  /**
   * Pasting a number that carries its own dial code switches the dropdown to
   * match, rather than mangling it into the currently-selected country.
   */
  const setPhone = (raw: string) =>
    setForm((f) => {
      const { code, national } = parsePhoneInput(raw, f.dialCode);
      return { ...f, dialCode: code, phone: national };
    });

  /**
   * Recompute the floor when the date field is focused, so a tab left open
   * overnight doesn't still offer yesterday — and clear a selection that has
   * since fallen into the past. The API re-checks regardless.
   */
  const refreshMinDate = () => {
    const today = deviceToday();
    setMinDate(today);
    setForm((f) => (f.date && f.date < today ? { ...f, date: "" } : f));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch("/api/book/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source,
          name: form.name,
          dialCode: form.dialCode,
          phone: form.phone,
          email: form.email,
          location: form.branch,
          condition: form.concern,
          date: form.date,
          company: form.company,
          attribution: getAttribution(),
        }),
      });
      const data = await res.json();
      // Carry the server's wording through when it explained itself: a past
      // date rejected as a bare "something went wrong" leaves the visitor with
      // nothing to act on.
      if (!res.ok || !data.ok) throw new Error(typeof data?.error === "string" ? data.error : "");
      // Enhanced Conversions: hashed email/phone travel with the conversion so
      // Ads can match it back to the click. Awaited before the redirect below,
      // or the page would unload before the tag reads the dataLayer.
      const user_data = await hashedUserData({
        email: form.email,
        dialCode: form.dialCode,
        phone: form.phone,
      });
      track("book_completed", { page, location: source, ...user_data });
      // Send to the dedicated thank-you page, remembering where to return. On
      // alleviatepainclinic.com only /lp/* reaches this app (workers/lp-proxy.js):
      // a plain /thank-you/ there is WordPress's old page, so a landing page
      // sends to /lp/thank-you/, the same page under a path the Worker forwards.
      const from = window.location.pathname + window.location.search;
      const thanks = window.location.pathname.startsWith("/lp/") ? "/lp/thank-you/" : "/thank-you/";
      window.location.href = `${thanks}?from=${encodeURIComponent(from)}`;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "");
      setStatus("error");
    }
  };

  return {
    form, setForm, set, setDialCode, setPhone,
    status, errorMsg,
    minDate, refreshMinDate, setDate,
    minDigits, maxDigits, digitsHint,
    concerns,
    onSubmit,
  };
}
