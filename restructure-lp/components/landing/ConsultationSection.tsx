"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { site } from "@/restructure-lp/data/site";
import { CONSULT_FEE, CONSULT_INCLUDES } from "@/restructure-lp/data/conversionContent";
import { CheckIcon } from "@/restructure-lp/components/icons";
import Image from "next/image";
import { useBookingLead } from "@/restructure-lp/components/ui/useBookingLead";
import { useHidesFloatingButtons } from "@/restructure-lp/components/ui/useHidesFloatingButtons";
import { useFieldErrors, FieldError, EMAIL_ERROR } from "@/restructure-lp/components/ui/useFieldErrors";
import ConsentNote from "@/restructure-lp/components/ui/ConsentNote";
import { Select, PhoneField, Honeypot, labelCls, fieldCls } from "@/restructure-lp/components/ui/CallbackForm";
import { btnPrimary, eyebrowLight } from "@/restructure-lp/components/ui/tokens";
import ConsultCarousel from "@/restructure-lp/components/variants/bands/ConsultCarousel";
import { ProgressFill, useAutoplay } from "@/restructure-lp/components/variants/bands/useAutoplay";

/**
 * The consultation fee beside the callback form, before the treatments.
 * The ad landing pages only. It takes the place of ./CallbackBar.tsx there.
 *
 * The client asked for it on the call whose notes reached us on 19 Oct 2026:
 * the fee and what it covers, as its own section, with the form next to it.
 *
 * One step. A two-step form (the lead sent at step 1) was discussed on the
 * same call and parked for later: see the call notes of 19 Oct 2026, item 9.
 *
 * Unlike the one-row bar, it shows on a phone too.
 *
 * One light card, the fee on a mint half and the form on a white half. Beside
 * the list of what the fee covers, a photograph from the clinic for each
 * item, in turn. It moves on by the shared motion rules (useAutoplay: 4.5 s,
 * in view, held by a hover, a touch or the keyboard, again 6 s after, never
 * under reduced motion or `motion=off`), and the current item fills over the
 * wait. Pointing at an item shows its photograph.
 *
 * A phone (600px and less) draws neither the list nor the slideshow: one
 * carousel of photo-and-name slides takes both places (variants/bands/
 * ConsultCarousel.tsx, LP-VARIANTS-PLAN.md round 2). The stacked list made
 * the band about 400px taller than it needed to be.
 */
export default function ConsultationSection({
  concernDefault,
  page,
  scanIncluded,
  fixed = false,
  includesOverride,
  ref,
}: {
  /** On the root section, for the compare switcher (components/variants/). */
  ref?: Ref<HTMLElement>;
  concernDefault: string;
  page: string;
  /**
   * False on the back and neck pages: their first consultation has no
   * ultrasound scan, and the hero and the header strip say so too.
   */
  scanIncluded: boolean;
  /**
   * The "consult=fixed" variant. The photographs are 800x800 squares, and a
   * phone's 16:10 frame cut about 37% of each, so here they keep their square
   * at every width. The list becomes chips that wrap, which gives back most
   * of the height the taller photograph takes. On a phone the carousel is
   * the compact one, a smaller square beside each name. The form does not change.
   */
  fixed?: boolean;
  /** Per-page includes override */
  includesOverride?: { text: string; img: string; alt: string }[];
}) {
  const {
    form, set, setDialCode, setPhone, status, errorMsg,
    minDigits, maxDigits, digitsHint, concerns,
    onSubmit, minDate, refreshMinDate, setDate,
  } = useBookingLead({ concernDefault, source: "consultation_section", page });
  const formRef = useHidesFloatingButtons<HTMLFormElement>();
  const { errors, formProps, errorId } = useFieldErrors();
  const sourceIncludes = includesOverride ?? CONSULT_INCLUDES;
  const includes = sourceIncludes.filter((p) => scanIncluded || !/ultrasound/i.test(p.text));
  const [slide, setSlide] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const { motion, running } = useAutoplay(panel);
  // Not on a phone: the slideshow is hidden there, and the carousel keeps its own time.
  const [wide, setWide] = useState(false);
  useEffect(() => setWide(matchMedia("(min-width: 601px)").matches), []);

  const heading = (
    <h2 className="mt-3 flex flex-wrap items-baseline gap-x-3 font-display text-[28px] font-light leading-[1.15] tracking-[-.3px] text-azure max-[600px]:text-[24px]">
      <span className="font-sans text-[50px] font-extrabold leading-none tracking-[-1px] max-[600px]:text-[42px]">
        {CONSULT_FEE}
      </span>
      consultation fee
    </h2>
  );
  // The photographs, one over another, the current one opaque. Above 600px
  // only: a phone has the carousel.
  // next/image directly, not Photo: Photo's wrapper is `relative`, which beat
  // the `absolute` here and stacked the five one under another.
  const photos = (
    <div
      className="relative aspect-square overflow-hidden rounded-[16px] bg-white shadow-card-sm"
    >
      {includes.map((p, i) => (
        <Image
          key={p.img}
          src={p.img}
          alt={slide === i ? p.alt : ""}
          fill
          sizes="210px"
          className={`object-cover transition-opacity duration-700 ${slide === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );

  return (
    <section ref={ref} id="callback" className="scroll-mt-[96px] bg-white py-14 max-[600px]:py-10">
      <div className="mx-auto max-w-content px-6">
        <div className="grid grid-cols-[1.2fr_1fr] overflow-hidden rounded-[24px] border border-card-border bg-white shadow-card max-[900px]:grid-cols-1">
        {/* --- The fee and what it covers --- */}
        <div
          ref={panel}
          className="bg-mint/50 p-8 max-[600px]:p-5"
        >
          <p className={eyebrowLight}>Your first consultation</p>
          {fixed ? (
            // Whole, square, and beside the fee rather than above the list: a
            // square the width of a phone added 113px, which the chips could
            // not give back, as the longer ones take a line each.
            <div className="grid grid-cols-[1fr_210px] items-center gap-6 max-[600px]:block">
              {heading}
              <div className="max-[600px]:hidden">{photos}</div>
            </div>
          ) : (
            heading
          )}

          <div className={`max-[600px]:hidden ${fixed ? "mt-6" : "mt-6 grid grid-cols-[1fr_210px] items-center gap-6"}`}>
            <div>
              <p className="font-sans text-[14.5px] font-bold text-azure">The consultation includes:</p>
              <ul className={fixed ? "mt-3 flex flex-wrap gap-2" : "mt-3 flex flex-col gap-1"}>
                {includes.map((p, i) => (
                  <li key={p.text}>
                    <button
                      type="button"
                      onPointerEnter={() => setSlide(i)}
                      onFocus={() => setSlide(i)}
                      onClick={() => setSlide(i)}
                      className={
                        fixed
                          ? `relative flex items-center gap-[6px] overflow-hidden rounded-full border py-[5px] pl-[5px] pr-3 text-left transition-colors ${slide === i ? "border-teal bg-white shadow-card-sm" : "border-teal/25 bg-white/60"}`
                          : `relative flex w-full items-start gap-3 overflow-hidden rounded-[10px] px-2 py-[7px] text-left transition-colors ${slide === i ? "bg-white shadow-card-sm" : ""}`
                      }
                    >
                      <span
                        className={`${fixed ? "flex h-5 w-5" : "mt-[1px] flex h-6 w-6"} shrink-0 items-center justify-center rounded-full transition-colors ${slide === i ? "bg-teal text-white" : "bg-white text-teal"}`}
                      >
                        <CheckIcon size={fixed ? 12 : 14} />
                      </span>
                      {/* One weight for every chip: bold on the current one changed its
                          width, and the chips re-wrapped with every slide. */}
                      {/* The wait for the next photograph, along the foot of the current item. */}
                      {slide === i && motion && wide && (
                        <ProgressFill
                          key={slide}
                          running={running}
                          onDone={() => setSlide((slide + 1) % includes.length)}
                          className={`absolute bottom-0 h-[3px] bg-teal ${fixed ? "inset-x-3" : "inset-x-2"}`}
                        />
                      )}
                      <span className={fixed ? "text-[14px] font-semibold leading-[1.3] text-azure" : `text-[15.5px] leading-[1.45] text-azure ${slide === i ? "font-bold" : "font-medium"}`}>{p.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {!fixed && photos}
          </div>
          <div className="min-[601px]:hidden">
            <ConsultCarousel includes={includes} compact={fixed} />
          </div>

          {/* The client asked for one line, not a booking flow: a booked
              video slot that a doctor then misses upsets the patient. The
              team offers it on the callback. */}
          <p className="mt-6 border-t border-teal/20 pt-5 text-[14.5px] leading-[1.6] text-[#33474e]">
            <strong className="text-azure">Teleconsultation is also available.</strong> Ask our team for it when they call you.
          </p>
        </div>

        {/* --- The form --- */}
        <div className="self-center p-8 max-[600px]:p-5">
          {/* The `name` attributes are for the browser's autofill and for the
              error under each field (useFieldErrors). The request is built
              from the form state in useBookingLead, not from them. */}
          <form
            ref={formRef}
            onSubmit={onSubmit}
            {...formProps}
            className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1"
          >
            <div className="col-span-full">
              <h3 className="font-display text-[26px] font-light leading-[1.2] tracking-[-.3px] text-azure max-[600px]:text-[22px]">
                Ask for a callback
              </h3>
              <p className="mt-[6px] text-[14.5px] text-[#33474e]">
                Leave your details. Our team calls you back, usually the same day.
              </p>
            </div>

                <div className="relative">
                  <label className={labelCls} htmlFor="ts-name">Full Name</label>
                  <input
                    id="ts-name"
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
                <div className="relative">
                  <label className={labelCls} htmlFor="ts-phone">Mobile Number</label>
                  <PhoneField
                    id="ts-phone"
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
                <div>
                  <label className={labelCls} htmlFor="ts-branch">Preferred Branch</label>
                  <Select id="ts-branch" name="branch" value={form.branch} onChange={set("branch")}>
                    {site.clinicList.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="ts-concern">Concern</label>
                  <Select id="ts-concern" name="concern" value={form.concern} onChange={set("concern")}>
                    {concerns.map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </div>
                <div className="relative">
                  <label className={labelCls} htmlFor="ts-email">Email</label>
                  <input
                    id="ts-email"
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
                {/* Optional, unlike in the modal: the CRM wants it when the visitor has one. */}
                <div className="relative">
                  <label className={labelCls} htmlFor="ts-date">Preferred Date</label>
                  <input
                    id="ts-date"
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
              className={`${btnPrimary} col-span-full justify-self-start whitespace-nowrap disabled:opacity-60 max-[600px]:w-full`}
            >
              {status === "sending" ? "Sending…" : "Request Callback"}
            </button>

            {status === "error" && (
              <p role="alert" className="col-span-full font-sans text-[14px] font-semibold text-[#b0433a]">
                {errorMsg || `Something went wrong. Please try again or call us on ${site.phone}.`}
              </p>
            )}

            <ConsentNote className="col-span-full text-[13px] leading-[1.5] text-[#46585e]" />
          </form>
        </div>
        </div>
      </div>
    </section>
  );
}
