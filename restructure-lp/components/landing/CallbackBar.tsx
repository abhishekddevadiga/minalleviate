"use client";

import { site } from "@/restructure-lp/data/site";
import { useBookingLead } from "@/restructure-lp/components/ui/useBookingLead";
import { useHidesFloatingButtons } from "@/restructure-lp/components/ui/useHidesFloatingButtons";
import { useFieldErrors, FieldError, EMAIL_ERROR } from "@/restructure-lp/components/ui/useFieldErrors";
import ConsentNote from "@/restructure-lp/components/ui/ConsentNote";
import {
  Select,
  PhoneField,
  Honeypot,
  labelCls,
  fieldCls,
} from "@/restructure-lp/components/ui/CallbackForm";
import { btnPrimary } from "@/restructure-lp/components/ui/tokens";

/**
 * The short callback form, before the treatments. Five fields on the first
 * row, then the optional date beside the button.
 *
 * Short on purpose. The preferred date is optional here, unlike in the modal:
 * the CRM wants it when the visitor has one, and this is still the version you
 * can complete without deciding to start.
 *
 * Desktop only. Stacked it is five fields deep — a full screen of form in the
 * middle of the page, which is the modal's tall card all over again, and a
 * phone already carries the ask in three other places: the sticky bar at the
 * foot, the button in the header, and the popup at the awards band.
 *
 * The fields come from components/ui/CallbackForm, which draws the same
 * bar on the re-laid-out inner pages, and the submission is the shared
 * useBookingLead — the /api/book payload, the attribution and the Enhanced
 * Conversions hashing are identical to every other form on the site. Only the
 * frame around them is this page's: a mint panel rather than that bar's white
 * band, so it reads as an object on the white section instead of another
 * band in a page that already alternates.
 */
export default function CallbackBar({
  concernDefault,
  page,
}: {
  concernDefault: string;
  /** Names the page in the lead and its `book_completed` event, e.g. "lp_shoulder_v2". */
  page: string;
}) {
  const {
    form, set, setDialCode, setPhone, status, errorMsg,
    minDigits, maxDigits, digitsHint, concerns, onSubmit,
    minDate, refreshMinDate, setDate,
  } = useBookingLead({ concernDefault, source: "inline_callback_bar", page });
  const formRef = useHidesFloatingButtons<HTMLFormElement>();
  const { errors, formProps, errorId } = useFieldErrors();

  return (
    <section
      id="callback"
      className="scroll-mt-[96px] bg-white py-14 max-[900px]:hidden"
    >
      <div className="mx-auto max-w-content px-6">
        <div className="rounded-[20px] border border-teal/20 bg-mint/50 p-7 max-[600px]:p-5">
          {/* The `name` attributes are for the browser's autofill and for the
              error under each field (useFieldErrors). The request is built
              from the form state in useBookingLead, not from them. */}
          <form ref={formRef} onSubmit={onSubmit} {...formProps} className="flex flex-wrap items-end gap-4">
            <div className="basis-full">
              <h2 className="font-display text-[26px] font-light leading-[1.2] tracking-[-.3px] text-azure max-[600px]:text-[22px]">
                Not sure where to start? Ask for a callback.
              </h2>
              <p className="mt-[6px] text-[14.5px] text-muted">
                Leave your number and our team calls you back, usually the same day.
              </p>
            </div>

            <div className="relative min-w-[150px] flex-[1_1_160px]">
              <label className={labelCls} htmlFor="v2cb-name">Full Name</label>
              <input
                id="v2cb-name"
                name="name"
                autoComplete="name"
                required
                value={form.name}
                onChange={set("name")}
                placeholder="Your name"
                className={fieldCls}
              />
              <FieldError float id={errorId("name")} message={errors.name} />
            </div>

            <div className="relative min-w-[220px] flex-[1_1_220px]">
              <label className={labelCls} htmlFor="v2cb-phone">Mobile Number</label>
              <PhoneField
                id="v2cb-phone"
                dialCode={form.dialCode}
                phone={form.phone}
                setDialCode={setDialCode}
                setPhone={setPhone}
                minDigits={minDigits}
                maxDigits={maxDigits}
                digitsHint={digitsHint}
              />
              <FieldError float id={errorId("phone")} message={errors.phone} />
            </div>

            <div className="relative min-w-[170px] flex-[1_1_190px]">
              <label className={labelCls} htmlFor="v2cb-email">Email</label>
              <input
                id="v2cb-email"
                name="email"
                autoComplete="email"
                data-error={EMAIL_ERROR}
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@email.com"
                className={fieldCls}
              />
              <FieldError float id={errorId("email")} message={errors.email} />
            </div>

            <div className="min-w-[140px] flex-[1_1_150px]">
              <label className={labelCls} htmlFor="v2cb-branch">Preferred Branch</label>
              <Select id="v2cb-branch" name="branch" value={form.branch} onChange={set("branch")}>
                {site.clinicList.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>

            <div className="min-w-[140px] flex-[1_1_150px]">
              <label className={labelCls} htmlFor="v2cb-concern">Concern</label>
              <Select id="v2cb-concern" name="concern" value={form.concern} onChange={set("concern")}>
                {concerns.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>

            {/* Does not grow: it wraps to the second row, beside the button. */}
            <div className="relative min-w-[150px] flex-[0_1_160px]">
              <label className={labelCls} htmlFor="v2cb-date">Preferred Date</label>
              <input
                id="v2cb-date"
                name="date"
                type="date"
                min={minDate}
                value={form.date}
                onChange={setDate}
                onFocus={refreshMinDate}
                className={`${fieldCls} h-[50px]`}
              />
              <FieldError float id={errorId("date")} message={errors.date} />
            </div>

            <Honeypot value={form.company} onChange={set("company")} />

            <button
              type="submit"
              disabled={status === "sending"}
              className={`${btnPrimary} whitespace-nowrap disabled:opacity-60`}
            >
              {status === "sending" ? "Sending…" : "Request Callback"}
            </button>

            {status === "error" && (
              <p role="alert" className="basis-full font-sans text-[14px] font-semibold text-[#b0433a]">
                {errorMsg || `Something went wrong. Please try again or call us on ${site.phone}.`}
              </p>
            )}

            <ConsentNote className="basis-full text-[13px] leading-[1.5] text-muted" />
          </form>
        </div>
      </div>
    </section>
  );
}
