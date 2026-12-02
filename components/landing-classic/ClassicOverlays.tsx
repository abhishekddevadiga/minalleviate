"use client";

import { useEffect, useState } from "react";
import { classicSite } from "@/data/landingClassic";
import ClassicLeadForm from "./ClassicLeadForm";
import { track } from "@/lib/track";

const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden
  >
    <path
      d="M10.036 24.436 24.436 10.036M10.036 10.036l14.4 14.4"
      stroke="currentColor"
      strokeWidth="2.16"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * The tab pinned to the right edge, and the booking modal it opens.
 *
 * The modal carries a third copy of the lead form; the original gives it an
 * empty <h2>, which is dropped here rather than rendered as an empty heading.
 */
export function ClassicStickyCta({ condition }: { condition: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <div
        className="book_an_appointment_popup"
        id="book_an_appointment_pop_up"
      >
        <button
          type="button"
          className="common_btn fs-20"
          onClick={() => {
            setOpen(true);
            track("book_click", { page: "lp_classic", location: "sticky_tab" });
          }}
        >
          <span className="call-number">{classicSite.stickyTab}</span>
        </button>
      </div>

      {open && (
        <div
          className="book_an_appointment_popup-modal is-open"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={classicSite.stickyTab}
        >
          <div
            className="book_an_appointment_popup-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="book_an_appointment_close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <CloseIcon />
            </button>
            <div className="book_an_appointment_form">
              <ClassicLeadForm source="lp_contact_form" condition={condition} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const DISMISSED_KEY = "alleviate_lp_classic_popup";

/**
 * The "Wait! Don't Leave in Pain!" interstitial.
 *
 * Trigger and suppression match the original's Popups configuration exactly:
 * `data-trigger="seconds"` with `data-trigger-number="5"`, and a close cookie
 * of one day (`data-tclose-cookie="d"`, `data-dclose-cookie="1"`). localStorage
 * stands in for that cookie, with the timestamp so the one-day window is real
 * rather than "once, forever".
 */
export function ClassicExitPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let dismissedAt = 0;
    try {
      dismissedAt = Number(localStorage.getItem(DISMISSED_KEY)) || 0;
    } catch {
      /* storage blocked — fall through and show it */
    }
    if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return;

    const t = setTimeout(() => setOpen(true), 5000);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {}
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  const p = classicSite.exitPopup;

  return (
    <div className="cl-spu-bg" onClick={dismiss}>
      <div
        className="cl-spu-box"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cl-spu-title"
      >
        <button
          type="button"
          className="cl-spu-close"
          onClick={dismiss}
          aria-label="Close"
        >
          &times;
        </button>
        <div className="cl-spu-content">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.img} alt="" />
          <h2 id="cl-spu-title">
            {p.title[0]}
            <br />
            {p.title[1]}
          </h2>
          <p>
            {p.body}
            <br />
            <strong>{p.callLine}</strong>
          </p>
          <a
            className="cl-spu-btn"
            href={p.ctaHref}
            onClick={() =>
              track("call_click", {
                page: "lp_classic",
                location: "exit_popup",
              })
            }
          >
            {p.ctaLabel}
          </a>
          <p>
            <span>{p.footnote}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
