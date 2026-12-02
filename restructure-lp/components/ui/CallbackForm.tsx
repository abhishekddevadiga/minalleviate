"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { site } from "@/restructure-lp/data/site";
import ConsentNote from "@/restructure-lp/components/ui/ConsentNote";
import { DIAL_CODES, phonePattern, phoneProblem } from "@/restructure-lp/data/dialCodes";
import { useBookingLead } from "@/restructure-lp/components/ui/useBookingLead";
import { useHidesFloatingButtons } from "@/restructure-lp/components/ui/useHidesFloatingButtons";
import { useModalDialog } from "@/restructure-lp/components/ui/useModalDialog";
import { track } from "@/restructure-lp/lib/track";
import { useFieldErrors, FieldError, EMAIL_ERROR } from "@/restructure-lp/components/ui/useFieldErrors";
import { bookBtn, DIAL_SELECT_CLS } from "@/restructure-lp/components/ui/tokens";

/**
 * Lead-capture forms for the re-laid-out inner pages: the inline bar under the
 * hero, and the popup every "Book a Consultation" button opens.
 *
 * The LAYOUT is the client's mockup — one row of fields rather than the tall
 * card the rest of the site uses. The styling is the site's own design system,
 * so these read as Alleviate pages, not as a separate microsite.
 *
 * Both run on the shared useBookingLead hook, so the /api/book payload, the
 * attribution and the Enhanced Conversions hashing stay identical everywhere.
 *
 * The field parts below are exported because components/landing/CallbackBar.tsx builds its
 * own one-row bar on them. The phone field in particular carries rules that
 * took a while to get right — pasting a number that brings its own dial code,
 * the select that clips its widest label if you constrain its width — and a
 * third hand-copied version of it would drift.
 */

export const labelCls = "mb-[6px] block font-sans text-[13px] font-bold text-[#37474f]";
// FIELD_BORDER is 3.6:1 on white. The old #d6d2c4 was 1.5:1, under the 3:1
// that WCAG 1.4.11 asks for the edge of a field (a11y audit C2).
const FIELD_BORDER = "border-[#8c8778]";
// 16px in every field and select: below that, iOS Safari zooms the page in
// when a field takes focus and does not zoom back.
export const fieldCls =
  `w-full rounded-[10px] border ${FIELD_BORDER} bg-white px-[14px] py-3 text-[16px] text-ink outline-none focus:border-teal`;

/** Native selects inset their own text; appearance-none + our chevron aligns them with the inputs. */
export function Select({
  id, name, value, onChange, children,
}: {
  id?: string;
  name: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  children: ReactNode;
}) {
  return (
    <span className="relative block">
      <select id={id} name={name} value={value} onChange={onChange} className={`${fieldCls} appearance-none pr-[38px]`}>
        {children}
      </select>
      <svg
        aria-hidden
        className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-muted"
        width="12" height="12" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

/**
 * Dial code and number in one bordered box, so it reads as a single field.
 * The caller puts <FieldError id={errorId("phone")} message={errors.phone} /> under it.
 */
export function PhoneField({
  id, dialCode, phone, setDialCode, setPhone, minDigits, maxDigits, digitsHint,
}: {
  id: string;
  dialCode: string;
  phone: string;
  setDialCode: (c: string) => void;
  setPhone: (v: string) => void;
  minDigits: number;
  maxDigits: number;
  digitsHint: string;
}) {
  return (
    <div className={`flex w-full overflow-hidden rounded-[10px] border ${FIELD_BORDER} bg-white focus-within:border-teal`}>
      <span className="relative shrink-0 border-r border-[#d6d2c4]">
        <select
          aria-label="Country dialling code"
          name="dialCode"
          value={dialCode}
          onChange={(e) => setDialCode(e.target.value)}
          className={DIAL_SELECT_CLS}
        >
          {DIAL_CODES.map((d) => (
            <option key={d.code} value={d.code}>{d.label}</option>
          ))}
        </select>
        <svg
          aria-hidden
          className="pointer-events-none absolute right-[5px] top-1/2 -translate-y-1/2 text-muted"
          width="11" height="11" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
      <input
        id={id}
        name="phone"
        required
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        // What useFieldErrors prints under the field for a number of the wrong length.
        data-error={phoneProblem(phone, dialCode) || `Enter a ${digitsHint}-digit mobile number.`}
        pattern={phonePattern(dialCode)}
        title={`Enter the ${digitsHint}-digit mobile number, without the country code.`}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="98765 43210"
        className="w-full min-w-0 border-0 px-[12px] py-3 text-[16px] text-ink outline-none"
      />
    </div>
  );
}

export function Honeypot({ value, onChange }: { value: string; onChange: (e: { target: { value: string } }) => void }) {
  return (
    <input
      type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"
      value={value} onChange={onChange} className="hidden"
    />
  );
}

/**
 * The inline callback bar directly under the hero — the mockup's one-row form.
 * No date field: at this point in the page the ask is deliberately as short as
 * it can be, and the popup further down collects the rest.
 */
export function InlineCallbackBar({
  concernDefault,
  compact = false,
}: {
  concernDefault: string;
  /**
   * The 2026-10-10 meeting's version, on the pages that have adopted it: a
   * short title, a "Submit" button (a "Request Callback" button read as a
   * second, separate action), and no bar below 900px, where the phone bar's
   * Call and Book lead. Book there goes to /book/, so the form is still one
   * tap away. Unset, the bar is unchanged.
   */
  compact?: boolean;
}) {
  const {
    form, set, setDialCode, setPhone, status, errorMsg,
    minDigits, maxDigits, digitsHint, concerns, onSubmit,
  } = useBookingLead({ concernDefault, source: "inline_callback_bar" });
  const formRef = useHidesFloatingButtons<HTMLFormElement>();
  const { errors, formProps, errorId } = useFieldErrors();

  return (
    <section
      id="consult"
      className={`scroll-mt-[76px] border-b border-card-border bg-white ${compact ? "max-[900px]:hidden" : ""}`}
    >
      <div className="mx-auto max-w-content px-6 py-7">
        {/* The `name` attributes are for the browser's autofill and for the
            error under each field (useFieldErrors). The request is built from
            the form state in useBookingLead, not from them. */}
        <form ref={formRef} onSubmit={onSubmit} {...formProps} className="flex flex-wrap items-end gap-4">
          <div className="basis-full font-display text-[17px] font-medium text-azure">
            {compact ? "Request a callback" : "Request a Callback — our team calls you back, usually same day"}
          </div>

          <div className="relative min-w-[150px] flex-[1_1_160px]">
            <label className={labelCls} htmlFor="cb-name">Full Name</label>
            <input id="cb-name" name="name" autoComplete="name" required value={form.name} onChange={set("name")} placeholder="Your name" className={fieldCls} />
            <FieldError float id={errorId("name")} message={errors.name} />
          </div>

          <div className="relative min-w-[190px] flex-[1_1_200px]">
            <label className={labelCls} htmlFor="cb-phone">Mobile Number</label>
            <PhoneField
              id="cb-phone" dialCode={form.dialCode} phone={form.phone}
              setDialCode={setDialCode} setPhone={setPhone}
              minDigits={minDigits} maxDigits={maxDigits} digitsHint={digitsHint}
            />
            <FieldError float id={errorId("phone")} message={errors.phone} />
          </div>

          <div className="relative min-w-[170px] flex-[1_1_190px]">
            <label className={labelCls} htmlFor="cb-email">Email <span className="font-normal text-muted">(optional)</span></label>
            <input id="cb-email" name="email" autoComplete="email" data-error={EMAIL_ERROR} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" className={fieldCls} />
            <FieldError float id={errorId("email")} message={errors.email} />
          </div>

          <div className="min-w-[140px] flex-[1_1_150px]">
            <label className={labelCls} htmlFor="cb-branch">Preferred Branch</label>
            <Select id="cb-branch" name="branch" value={form.branch} onChange={set("branch")}>
              {site.clinicList.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>

          <div className="min-w-[140px] flex-[1_1_150px]">
            <label className={labelCls} htmlFor="cb-concern">Concern</label>
            <Select id="cb-concern" name="concern" value={form.concern} onChange={set("concern")}>
              {concerns.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>

          <Honeypot value={form.company} onChange={set("company")} />

          <button type="submit" disabled={status === "sending"} className={`${bookBtn} whitespace-nowrap max-[600px]:w-full`}>
            {status === "sending" ? "Sending…" : compact ? "Submit" : "Request Callback"}
          </button>

          {/* The consent line the landing pages carry under every form. */}
          <ConsentNote className="basis-full text-[13px] leading-[1.5] text-muted" />

          {status === "error" && (
            <p role="alert" className="basis-full font-sans text-[14px] font-semibold text-[#b0433a]">
              {errorMsg || `Something went wrong. Please try again or call us on ${site.phone}.`}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

/** The full form inside the popup — the bar's fields plus a preferred date. */
function ModalForm({ concernDefault }: { concernDefault: string }) {
  const {
    form, set, setDialCode, setPhone, status, errorMsg,
    minDate, refreshMinDate, setDate, minDigits, maxDigits, digitsHint, concerns, onSubmit,
  } = useBookingLead({ concernDefault, source: "book_modal" });
  const { errors, formProps, errorId } = useFieldErrors();

  return (
    <form onSubmit={onSubmit} {...formProps} className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
      <div>
        <label className={labelCls} htmlFor="bm-name">Full Name</label>
        <input id="bm-name" name="name" autoComplete="name" required value={form.name} onChange={set("name")} placeholder="Your name" className={fieldCls} />
        <FieldError id={errorId("name")} message={errors.name} />
      </div>
      <div>
        <label className={labelCls} htmlFor="bm-phone">Mobile Number</label>
        <PhoneField
          id="bm-phone" dialCode={form.dialCode} phone={form.phone}
          setDialCode={setDialCode} setPhone={setPhone}
          minDigits={minDigits} maxDigits={maxDigits} digitsHint={digitsHint}
        />
        <FieldError id={errorId("phone")} message={errors.phone} />
      </div>
      <div>
        <label className={labelCls} htmlFor="bm-email">Email <span className="font-normal text-muted">(optional)</span></label>
        <input id="bm-email" name="email" autoComplete="email" data-error={EMAIL_ERROR} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" className={fieldCls} />
        <FieldError id={errorId("email")} message={errors.email} />
      </div>
      <div>
        <label className={labelCls} htmlFor="bm-branch">Select Branch</label>
        <Select id="bm-branch" name="branch" value={form.branch} onChange={set("branch")}>
          {site.clinicList.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>
      <div>
        <label className={labelCls} htmlFor="bm-concern">Concern</label>
        <Select id="bm-concern" name="concern" value={form.concern} onChange={set("concern")}>
          {concerns.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>
      <div>
        <label className={labelCls} htmlFor="bm-date">Preferred Date</label>
        {/* h-[50px] matches what the other fields resolve to: a date input's
            native calendar internals render a couple of pixels taller. */}
        <input
          id="bm-date" name="date" type="date" required min={minDate} value={form.date}
          onChange={setDate} onFocus={refreshMinDate}
          className={`${fieldCls} h-[50px]`}
        />
        {/* The reason the browser refused the field. */}
        <FieldError id={errorId("date")} message={errors.date} />
      </div>

      <Honeypot value={form.company} onChange={set("company")} />

      {status === "error" && (
        <p role="alert" className="col-span-full font-sans text-[14px] font-semibold text-[#b0433a]">
          {errorMsg || `Something went wrong. Please try again or call us on ${site.phone}.`}
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className={`${bookBtn} col-span-full w-full`}>
        {status === "sending" ? "Sending…" : "Request a Callback"}
      </button>
      <ConsentNote className="col-span-full font-sans text-[12px] leading-[1.5] text-muted" />
    </form>
  );
}

/**
 * A button that opens the callback form in a centred popup. Every
 * "Book a Consultation" on these pages is one of these.
 */
export function BookPopupButton({
  concernDefault,
  className = "",
  location = "book_modal",
  children,
}: {
  concernDefault: string;
  className?: string;
  /** Where the CTA lives, for analytics. Page is derived from the URL. */
  location?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dialog = useModalDialog<HTMLDivElement>(open, () => setOpen(false));

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          track("book_click", { location, page: window.location.pathname });
          setOpen(true);
        }}
      >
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
                className="absolute -top-3 right-0 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white text-[18px] text-azure"
              >
                ×
              </button>
              <div className="rounded-[20px] bg-white p-[30px] text-ink max-[600px]:p-6">
                <h3 className="text-[23px] font-extrabold text-azure">Request a Callback</h3>
                <p className="mb-[22px] mt-1 text-[14px] text-muted">
                  Share a few details and our team will call you back.
                </p>
                <ModalForm concernDefault={concernDefault} />
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
