"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Reads ?from= (the page the visitor submitted from) and offers a way back.
 *
 * It does NOT send them back on its own. It used to, on an eight-second
 * countdown, and that is the wrong behaviour for this page: the visitor has
 * just handed over their number, and the sentence that tells them what
 * happens next was being pulled out from under them while they read it — on
 * a slow phone, sometimes before the page had settled. Whoever wants to carry
 * on reading now decides when.
 *
 * Only same-origin paths are honoured, so the query param cannot be used as
 * an open redirect.
 */
export default function ThankYouActions() {
  const [dest, setDest] = useState("/");

  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    // Allow only same-origin paths ("/..."); reject "//host" and full URLs.
    setDest(from && from.startsWith("/") && !from.startsWith("//") ? from : "/");

    // Deliberately no conversion event here.
    //
    // The submit handler in useBookingLead already fires book_completed, and
    // it is the only place that can attach the hashed email/phone that
    // Enhanced Conversions needs. Firing again on this URL would double-count
    // every booking, and would also count refreshes, back-navigation and
    // anyone who simply opens /thank-you directly.
    //
    // The "conversion URL" pattern is the right one for a server-rendered
    // form-post flow; this form is client-side and already knows the exact
    // moment of success.
  }, []);

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <a
        href={dest}
        className="press inline-block cursor-pointer rounded-[11px] bg-lime px-[30px] py-[15px] font-sans text-[16px] font-bold text-ink no-underline hover:bg-lime-hover"
      >
        Back to the page
      </a>
      {/* The second way out, for anyone who arrived from a page they are done
          with. Hidden when ?from= was absent, since it would repeat the
          button beside it. */}
      {dest !== "/" && (
        <Link
          href="/"
          className="press inline-block cursor-pointer rounded-[11px] border-[1.5px] border-white/35 px-[30px] py-[13.5px] font-sans text-[16px] font-bold text-white no-underline hover:bg-white/[.08]"
        >
          Go to home
        </Link>
      )}
    </div>
  );
}
