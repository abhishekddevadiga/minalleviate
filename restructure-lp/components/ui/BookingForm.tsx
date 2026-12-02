"use client";

import { site } from "@/restructure-lp/data/site";
import { useBookingLead } from "@/restructure-lp/components/ui/useBookingLead";
import { DIAL_CODES, phonePattern, phoneProblem } from "@/restructure-lp/data/dialCodes";
import { useFieldErrors, FieldError, EMAIL_ERROR } from "@/restructure-lp/components/ui/useFieldErrors";
import { DIAL_SELECT_CLS } from "@/restructure-lp/components/ui/tokens";
import ConsentNote from "@/restructure-lp/components/ui/ConsentNote";

const labelCls = "mb-[6px] block font-sans text-[13px] font-bold text-[#37474f]";
// 16px in every field and select, the dial code included: below that, iOS
// Safari zooms the page in when a field takes focus and does not zoom back.
// FIELD_BORDER is 3.6:1 on white. The old #d6d2c4 was 1.5:1, under the 3:1
// that WCAG 1.4.11 asks for the edge of a field (a11y audit C2).
const FIELD_BORDER = "border-[#8c8778]";
const fieldCls =
  `w-full rounded-[10px] border ${FIELD_BORDER} px-[14px] py-3 text-[16px] text-ink outline-none focus:border-teal`;

/**
 * A select that lines up with the text inputs beside it.
 *
 * At identical padding a native select still sits its text a few pixels
 * further right than an <input>: the platform adds its own inner inset on top
 * of ours, so "Whitefield" sat right of "you@email.com" in the next column.
 * appearance-none drops that inset along with the native arrow, which we then
 * redraw — the same trick, and the same chevron, as the dial-code select.
 * pr leaves room so a long branch name never runs under it.
 */
function SelectField({
  id,
  name,
  value,
  onChange,
  children,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  children: React.ReactNode;
}) {
  return (
    <span className="relative block">
      <select id={id} name={name} value={value} onChange={onChange} className={`${fieldCls} appearance-none bg-white pr-[38px]`}>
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
 * Short lead-capture form used both on condition heroes and as the /book page.
 * Submits to /api/book with page attribution; a hidden honeypot deters bots.
 * The state and the submission itself live in useBookingLead, which the
 * redesigned inner pages' own forms share.
 *
 * `variant` only changes how the card is lifted off its background: the drop
 * shadow that reads as depth over the dark azure hero turns to grey mud on a
 * white section, which wants a hairline border instead.
 */
export default function BookingForm({
  concernDefault,
  variant = "floating",
  branchDefault,
  titleAs: Title = "h3",
}: {
  concernDefault: string;
  variant?: "floating" | "framed";
  /** Preselect a branch — the location pages pass their own. */
  branchDefault?: string;
  /**
   * The title's heading level. /book/ passes "h2": there the form sits right
   * under the h1, and an h3 skipped a level (a11y audit C3).
   */
  titleAs?: "h2" | "h3";
}) {
  const {
    form, set, setDialCode, setPhone,
    status, errorMsg,
    minDate, refreshMinDate, setDate,
    minDigits, maxDigits, digitsHint,
    concerns,
    onSubmit,
  } = useBookingLead({ concernDefault, branchDefault });
  const { errors, formProps, errorId } = useFieldErrors();

  return (
    <div
      id="book"
      // `min-w-[320px]` is for the side-by-side layouts, where this is a flex
      // item that must not be squeezed to a sliver next to a photo. On a phone
      // there is nothing beside it and the floor became a hard minimum:
      // 320 of content plus 60 of padding is 380, wider than a 390px screen
      // once its container has any gutter at all, so the form ran off the
      // right edge — most visibly inside the booking modal, which adds 20px
      // each side of its own.
      className={`w-full min-w-[320px] max-w-full flex-1 basis-[440px] rounded-[20px] bg-white p-[30px] text-ink max-[600px]:min-w-0 max-[600px]:p-5 ${
        variant === "framed"
          ? "border border-card-border shadow-card"
          : "shadow-[0_30px_60px_rgba(0,0,0,.3)]"
      }`}
    >
      <Title className="text-[23px] font-extrabold text-azure">Request a Callback</Title>
      <p className="mt-1 text-[14px] text-muted">Share a few details and our team will call you back.</p>

      {/* The `name` attributes are for the browser's autofill and for the
          error under each field (useFieldErrors). The request is built from
          the form state in useBookingLead, not from them. */}
      <form onSubmit={onSubmit} {...formProps} className="mt-[22px] grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
        <div>
          <label className={labelCls} htmlFor="bf-name">Full Name</label>
          <input id="bf-name" name="name" autoComplete="name" required value={form.name} onChange={set("name")} placeholder="Your name" className={fieldCls} />
          <FieldError id={errorId("name")} message={errors.name} />
        </div>
        <div>
          <label className={labelCls} htmlFor="bf-mobile">Mobile Number</label>
          {/* Dial code and number share one bordered box so it reads as a
              single field. `pattern` gives the browser's own validation the
              same 10-digit rule the API enforces. */}
          <div className={`flex w-full overflow-hidden rounded-[10px] border ${FIELD_BORDER} focus-within:border-teal`}>
            {/* appearance-none + our own chevron. A native select reserves
                space for its arrow INSIDE the box, so constraining the width
                clipped the longest label ("AE +971" -> "AE +97"). Drawing the
                chevron ourselves means the text gets the full width and we
                control the gap exactly. Width is set from the widest label
                ("OM +968", ~70px at 16px) plus padding - measure before
                shrinking this, or the longest codes silently truncate. */}
            <span className="relative shrink-0 border-r border-[#d6d2c4]">
              <select
                aria-label="Country dialling code"
                name="dialCode"
                value={form.dialCode}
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
              id="bf-mobile"
              name="phone"
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              data-error={phoneProblem(form.phone, form.dialCode) || `Enter a ${digitsHint}-digit mobile number.`}
              // No maxLength: it truncates the RAW text, so pasting
              // "+91 98765 43210" (15 chars) was cut to "+91 98765 " before
              // onChange ever ran, leaving "9198765". onChange clamps the
              // digits itself, which is the correct place to do it.
              pattern={phonePattern(form.dialCode)}
              title={`Enter the ${digitsHint}-digit mobile number, without the country code.`}
              value={form.phone}
              // toNationalNumber, not a bare digit-strip: pasting
              // "+91 98765 43210" must drop the 91 rather than truncate to
              // "9198765432". Shared with the API so both behave the same.
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98765 43210"
              className="w-full min-w-0 border-0 px-[12px] py-3 text-[16px] text-ink outline-none"
            />
          </div>
          <FieldError id={errorId("phone")} message={errors.phone} />
        </div>
        <div>
          <label className={labelCls} htmlFor="bf-email">Email <span className="font-normal text-muted">(optional)</span></label>
          <input id="bf-email" name="email" autoComplete="email" data-error={EMAIL_ERROR} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" className={fieldCls} />
          <FieldError id={errorId("email")} message={errors.email} />
        </div>
        <div>
          <label className={labelCls} htmlFor="bf-branch">Select Branch</label>
          <SelectField id="bf-branch" name="branch" value={form.branch} onChange={set("branch")}>
            {site.clinicList.map((c) => <option key={c}>{c}</option>)}
          </SelectField>
        </div>
        <div>
          <label className={labelCls} htmlFor="bf-concern">Concern</label>
          <SelectField id="bf-concern" name="concern" value={form.concern} onChange={set("concern")}>
            {concerns.map((c) => <option key={c}>{c}</option>)}
          </SelectField>
        </div>
        <div>
          <label className={labelCls} htmlFor="bf-date">Preferred Date</label>
          {/* min greys out past days in the native picker. onFocus recomputes
              it so a tab left open overnight doesn't still offer yesterday —
              and clears a selection that has since fallen into the past. The
              API re-checks regardless; this attribute is only the UX half. */}
          <input
            id="bf-date"
            name="date"
            type="date"
            required
            min={minDate}
            value={form.date}
            onChange={setDate}
            onFocus={refreshMinDate}
            // h-[50px]: a date input's native calendar internals render 2px
            // taller than a plain text box, so this field stood proud of the
            // Concern select beside it. line-height doesn't reach inside the
            // shadow DOM that causes it; an explicit border-box height does.
            // 50px is what the other fields resolve to (24px padding + 24px
            // line + 2px border) — keep the three in step if any of those change.
            className={`${fieldCls} bg-white h-[50px]`}
          />
          {/* The reason the browser refused the field. */}
          <FieldError id={errorId("date")} message={errors.date} />
        </div>

        {/* Honeypot — visually hidden, off the tab order. Bots fill it; humans don't. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={form.company}
          onChange={set("company")}
          className="hidden"
          name="company"
        />

        {status === "error" && (
          <p role="alert" className="col-span-full text-[14px] font-semibold text-[#b0433a]">
            {errorMsg || `Something went wrong. Please try again or call us on ${site.phone}.`}
          </p>
        )}

        <button
          type="submit"
          disabled={status === "sending"}
          className="press col-span-full mt-[2px] cursor-pointer rounded-[10px] border-none bg-azure py-[14px] font-sans text-[16px] font-bold text-white hover:bg-[#16303a] disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Request a Callback"}
        </button>
        <ConsentNote className="col-span-full text-[12px] leading-[1.5] text-muted" />
      </form>
    </div>
  );
}
