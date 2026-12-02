"use client";

import { useState, type FormEvent } from "react";
import { classicSite } from "@/data/landingClassic";
import { getAttribution } from "@/lib/attribution";
import { track } from "@/lib/track";
import { hashedUserData } from "@/lib/enhancedConversions";

/**
 * The lead form that appears twice on each campaign page — once beside the
 * intro copy, once in the contact section.
 *
 * Visually this is the original Contact Form 7 form, field for field. What sits
 * behind it is not: CF7 posted to WordPress and fanned out to a Pabbly webhook,
 * neither of which survives the rebuild, so this posts to /api/book like every
 * other form on the site and reaches the CRM through BOOKING_WEBHOOK_URL.
 *
 * The ad attribution CF7 carried in ~12 hidden inputs (gclid, campaign_id,
 * keyword, device_type …) is not reproduced as hidden fields: lib/attribution
 * already captures those from the URL on landing and persists them across
 * navigation, which also survives a visitor who lands on one page and converts
 * on another — something the hidden-input approach could not do.
 *
 * `source` distinguishes the two placements so the CRM can tell which of the
 * page's two forms actually converts.
 */
export default function ClassicLeadForm({
  source,
  condition,
}: {
  source: "lp_hero_form" | "lp_contact_form";
  /** The page's condition, sent with the lead: this form has no field for it. */
  condition: string;
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    branch: "",
    message: "",
    company: "", // honeypot — real visitors never fill a hidden field
  });
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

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
          // The original's field is a bare tel input with no country selector,
          // so the number is always national and the dial code is implied.
          dialCode: "+91",
          phone: form.phone,
          email: form.email,
          location: form.branch,
          condition,
          notes: form.message,
          company: form.company,
          attribution: getAttribution(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw new Error(typeof data?.error === "string" ? data.error : "");

      const user_data = await hashedUserData({
        email: form.email,
        dialCode: "+91",
        phone: form.phone,
      });
      track("book_completed", {
        page: "lp_classic",
        location: source,
        ...user_data,
      });

      const from = window.location.pathname + window.location.search;
      window.location.href = `/thank-you/?from=${encodeURIComponent(from)}`;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "");
      setStatus("error");
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate={false}>
      <div className="form_row">
        <div className="form_col">
          <label htmlFor={`${source}-name`}>Full Name*</label>
          <span className="wpcf7-form-control-wrap">
            <input
              id={`${source}-name`}
              name="your-name"
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={form.name}
              onChange={set("name")}
            />
          </span>
        </div>
        <div className="form_col">
          <label htmlFor={`${source}-phone`}>Mobile Number*</label>
          <span className="wpcf7-form-control-wrap">
            <input
              id={`${source}-phone`}
              name="phone"
              type="tel"
              required
              minLength={10}
              maxLength={14}
              value={form.phone}
              onChange={set("phone")}
            />
          </span>
        </div>
        <div className="form_col">
          <label htmlFor={`${source}-email`}>Email*</label>
          <span className="wpcf7-form-control-wrap">
            <input
              id={`${source}-email`}
              name="your-email"
              type="email"
              required
              maxLength={400}
              autoComplete="email"
              value={form.email}
              onChange={set("email")}
            />
          </span>
        </div>
        <div className="form_col">
          <label htmlFor={`${source}-branch`}>Select Branch</label>
          <span className="wpcf7-form-control-wrap">
            <select
              id={`${source}-branch`}
              name="branch"
              value={form.branch}
              onChange={set("branch")}
            >
              <option value="">&mdash;Please choose an option&mdash;</option>
              {classicSite.branchOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </span>
        </div>
        {/* `select_col` is the theme's full-width modifier; on the original it
            sits on the message field, not the branch field. */}
        <div className="form_col select_col">
          <label htmlFor={`${source}-message`}>Message</label>
          <span className="wpcf7-form-control-wrap">
            <textarea
              id={`${source}-message`}
              name="your-message"
              rows={10}
              maxLength={2000}
              value={form.message}
              onChange={set("message")}
            />
          </span>
        </div>
      </div>

      {/* Honeypot: off-screen rather than display:none, which some bots skip. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: "-9999px",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        <label htmlFor={`${source}-company`}>Company</label>
        <input
          id={`${source}-company`}
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={form.company}
          onChange={set("company")}
        />
      </div>

      <div className="form_section_btn">
        <button
          type="submit"
          className="common_btn fs-20"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending…" : "Submit"}
        </button>
      </div>

      {status === "error" && (
        <p role="alert" className="cl-form-error">
          {errorMsg || "Something went wrong. Please call us instead."}
        </p>
      )}
    </form>
  );
}
