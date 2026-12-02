"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import type { VideoTestimonial, Treatment } from "@/restructure-lp/data/conditionPages";
import { THERAPY_REVIEW, UNCONFIRMED_THERAPY_LABELS, type TreatmentStep } from "@/restructure-lp/data/conversionContent";
import Placeholder from "@/restructure-lp/components/ui/Placeholder";
import VideoModal, { PlayIcon, InstagramGlyph, igGradient, isInstagram, thumbSrc } from "@/restructure-lp/components/ui/VideoModal";
import { CheckIcon, PathIcon } from "@/restructure-lp/components/icons";
import { eyebrowCls, h2Cls } from "@/restructure-lp/components/ui/tokens";

/**
 * The interactive bands of the inner pages.
 *
 * Layouts are the client's mockup — the ticked symptom grid with a live result
 * panel, the pill tabs over a white card. Styling throughout is the site's own
 * design system.
 *
 * Each band takes its "book" action as a node (`cta`). The page decides what
 * that action is — the callback popup, or a tracked link to /book/ — so these
 * bands carry no tracking values of their own.
 */

/**
 * The symptom checker. Ticking cards updates the panel beneath with how many
 * matched and what that usually points to — the mockup's own three states.
 */
export function SymptomMatcher({
  eyebrow, h2, intro, items, cta, resultLead, id = "symptoms", meter, children,
}: {
  eyebrow: string;
  h2: string;
  intro?: string;
  items: string[];
  cta: ReactNode;
  /**
   * What a strong match points to. A condition page names the condition; a
   * procedure page says the procedure is worth discussing.
   */
  resultLead: string;
  id?: string;
  /**
   * Opt-in: a white result panel with a bar that fills, and turns from green
   * to red, as the reader ticks more items. Asked for in the 2026-10-10
   * meeting. The bar counts ticks and nothing else, so `note` must say the
   * list cannot diagnose or grade the condition. Unset, the panel is the
   * mockup's dark one, unchanged.
   */
  meter?: { note: string };
  /** Under the result panel, inside the same section. */
  children?: ReactNode;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const count = checked.filter(Boolean).length;

  const heading = count === 0 ? "Tick what matches how you feel" : `${count} of ${items.length} symptoms match`;
  const body =
    count === 0
      ? "Select any that apply and we'll tell you what they usually point to."
      : count <= 2
        ? "Worth having the cause identified before it becomes a bigger problem."
        : resultLead;

  return (
    <section id={id} className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-[980px] px-6">
        <div className="mx-auto mb-10 max-w-[680px] text-center">
          <div className={eyebrowCls}>{eyebrow}</div>
          <h2 className={h2Cls}>{h2}</h2>
          {intro && <p className="mt-[14px] text-[16.5px] leading-[1.6] text-body">{intro}</p>}
        </div>

        <div className="grid grid-cols-2 gap-[14px] max-[820px]:grid-cols-1">
          {items.map((text, i) => (
            <label
              key={text}
              className={`relative flex cursor-pointer items-start gap-3 rounded-[14px] border p-[18px] transition-colors ${
                checked[i] ? "border-teal bg-mint/60" : "border-card-border bg-white"
              }`}
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
                className="peer sr-only"
              />
              {/* The focus ring of the row. The checkbox itself is hidden, so
                  a keyboard user could not see which row they were on. Drawn
                  by a sibling of the checkbox, not by `:has()` on the label,
                  which older browsers do not know. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -inset-px rounded-[14px] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal"
              />
              {/* The site's static checklists draw a filled mint tick as
                  decoration. This one is a real control, so an unticked box has
                  to look unticked: empty ring first, filled tick once chosen. */}
              <span
                aria-hidden
                className={`mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  checked[i] ? "border-teal bg-teal text-white" : "border-card-border bg-white text-transparent"
                }`}
              >
                <CheckIcon size={14} />
              </span>
              <span className="text-[15.5px] font-semibold leading-[1.5] text-[#37474f]">{text}</span>
            </label>
          ))}
        </div>

        {meter ? (
          <CountMeter
            count={count}
            total={items.length}
            lead={resultLead}
            note={meter.note}
            cta={cta}
            onClear={() => setChecked(items.map(() => false))}
          />
        ) : (
          <div className="mt-9 flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-azure px-9 py-8 max-[600px]:px-6">
            {/* Polite: a screen reader says the new count after each tick. */}
            <div aria-live="polite">
              <div className="font-display text-[22px] font-medium text-white max-[600px]:text-[20px]">{heading}</div>
              <div className="mt-2 max-w-[400px] text-[15px] leading-[1.55] text-[#c9d8dc]">{body}</div>
            </div>
            {cta}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/**
 * The bar's four steps, by the share of items ticked: with 8 items, 1-2, 3-4,
 * 5-6 and 7-8. The words are NEW copy that needs clinician review. Green, yellow, orange,
 * then the site's `alert` clay rather than a pure red, so it stays inside the
 * palette. The word beside each colour carries the same meaning, so nothing
 * depends on seeing the colour. `ink` is the same hue dark enough for 4.5:1
 * text on white: the bar's yellow is about 2:1 and would fail as text.
 */
const METER_STEPS = [
  { upTo: 0.25, color: "#4f9a5e", ink: "#2f6e3c", word: "Keep an eye on it" },
  { upTo: 0.5, color: "#d9a92b", ink: "#7d5f00", word: "Worth a check-up" },
  { upTo: 0.75, color: "#e07a35", ink: "#9c4614", word: "A doctor visit is advised" },
  { upTo: 1, color: "#b0472f", ink: "#b0472f", word: "Book an assessment soon" },
] as const;

function CountMeter({
  count, total, lead, note, cta, onClear,
}: {
  count: number;
  total: number;
  lead: string;
  note: string;
  cta: ReactNode;
  onClear: () => void;
}) {
  const share = count / total;
  const step = METER_STEPS.find((s) => share <= s.upTo) ?? METER_STEPS[METER_STEPS.length - 1];
  const status = count === 0 ? "Nothing selected yet" : `${count} of ${total} selected`;

  return (
    <div className="mt-9 rounded-[20px] border border-card-border bg-white p-8 shadow-card-sm max-[600px]:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        {/* Polite: a screen reader says the new count after each tick. */}
        <p aria-live="polite" className="font-display text-[22px] font-medium text-azure max-[600px]:text-[20px]">
          {status}
          {count ? (
            <span className="ml-3 font-sans text-[15px] font-bold" style={{ color: step.ink }}>
              {/* Read aloud as two phrases, not "selectedKeep". */}
              <span className="sr-only">. </span>
              {step.word}
            </span>
          ) : null}
        </p>
        {count ? (
          <button
            type="button"
            onClick={onClear}
            className="-my-2 cursor-pointer border-0 bg-transparent px-0 py-2 font-sans text-[14px] font-bold text-teal hover:underline"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div
        role="progressbar"
        aria-label="Features selected"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
        aria-valuetext={status}
        className="mt-4 h-3 overflow-hidden rounded-full bg-[#ebe8de]"
      >
        <div
          className="h-full rounded-full transition-[width,background-color] duration-300 ease-smooth motion-reduce:transition-none"
          style={{ width: `${share * 100}%`, backgroundColor: step.color }}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-[560px]">
          <p className="text-[15.5px] leading-[1.6] text-[#37474f]">
            {count ? lead : "Tick the features you notice. The bar fills as you tick."}
          </p>
          <p className="mt-2 text-[14px] leading-[1.55] text-muted">{note}</p>
        </div>
        {cta}
      </div>
    </div>
  );
}

/** A real photo of the room where a treatment step happens. */
export type StepPhoto = { src: string; alt: string; caption: string };

/** Time between one step lighting and the next, and the length of each fade. */
const STEP_DELAY_MS = 350;
const STEP_FADE_MS = 700;
/**
 * How long the slideshow stays on one step. A step is about 25 words, which
 * is about 7 seconds at an adult reading speed, plus a look at the photo.
 */
const STEP_SHOW_MS = 8000;

/**
 * The three steps of the white "How we treat it" band, beside one large photo
 * of the room where the chosen step happens. Step 1 is chosen at the start.
 * Pointing at a step, or tapping or focusing its title, fades the photo to
 * that step's room. The text of every step stays on screen: only the photo
 * changes, so a reader who never points at anything still reads all three.
 *
 * On first view the steps light up in order, the way the landing pages'
 * diagnosis path does (components/sections/DiagnosisPath.tsx): each sits at
 * 40% until scrolled to, 350ms apart. The server HTML has every step lit. They
 * dim only after mount, and never for `prefers-reduced-motion`, so without
 * JavaScript or with reduced motion nothing is hidden and nothing fades.
 *
 * Below 900px the photo sits above the steps.
 *
 * Slideshow: once every step is lit and the whole list is on screen, the
 * chosen step moves on by itself every STEP_SHOW_MS, 1 → 2 → 3 → 1, and a bar
 * under the chosen step shows the time left. One Web Animation is both the
 * bar and the timer: its end moves to the next step, so pausing it pauses
 * both. It runs on, in a loop, and pauses only while the mouse is over the
 * steps or the photo, while keyboard focus is on a step, while the list is
 * partly off screen, and while the tab is hidden. A click or tap on a step
 * shows that step and the loop goes on from there. The Pause button stops and
 * starts it (WCAG 2.2.2: content that changes by itself for more than 5
 * seconds must have one). With `prefers-reduced-motion` it never starts.
 */
function StepsWithPhoto({ steps, photos }: { steps: TreatmentStep[]; photos: StepPhoto[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(steps.length - 1);
  const [chosen, setChosen] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<Animation | null>(null);
  const running = autoplay && inView && !hovered && !focused && !pageHidden && lit >= steps.length - 1;
  const runningRef = useRef(running);
  runningRef.current = running;

  // The slideshow's eyes: the whole list on screen, and the tab in front.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAutoplay(false);
    // 0.95, not 1: sub-pixel rounding can keep a fully visible list at 0.999.
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.95), { threshold: [0, 0.95] });
    io.observe(el);
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // One timer for each chosen step. It starts paused or running, as things stand.
  useEffect(() => {
    const bar = barRef.current;
    if (!autoplay || !bar) return;
    const anim = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: STEP_SHOW_MS, fill: "forwards" });
    anim.onfinish = () => setChosen((c) => (c + 1) % steps.length);
    if (!runningRef.current) anim.pause();
    timer.current = anim;
    return () => anim.cancel();
  }, [chosen, autoplay, steps.length]);

  useEffect(() => {
    if (running) timer.current?.play();
    else timer.current?.pause();
  }, [running]);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLit(-1);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.step);
          // Forward only: scrolling back up does not unlight a step.
          setLit((prev) => Math.max(prev, i));
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0.4 },
    );
    el.querySelectorAll("[data-step]").forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <div
      // Why the slideshow waits, for tests and for whoever debugs it next.
      data-slideshow={running ? "running" : !autoplay ? "stopped" : !inView ? "off-screen" : hovered ? "hover" : focused ? "focus" : pageHidden ? "hidden" : "lighting"}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      // Keyboard focus in the steps pauses the loop, as hover does. Not a
      // mouse click's focus (no :focus-visible), or a clicked step would hold
      // the loop after the mouse left. Not the Pause button either.
      onFocus={(e) => setFocused(e.target.closest("[data-step]") !== null && e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      className="mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-6"
    >
      <figure className="min-[901px]:order-2">
        {/* The three photos stacked, the chosen one on top. All three are in
            the HTML, so a change is a fade, not a fresh download. */}
        <div id="treat-photo" className="relative aspect-[3/2] overflow-hidden rounded-[20px] bg-cream shadow-card">
          {photos.map((ph, i) => (
            <Image
              key={ph.src}
              src={ph.src}
              alt={i === chosen ? ph.alt : ""}
              aria-hidden={i === chosen ? undefined : true}
              fill
              sizes="(max-width:900px) 92vw, 580px"
              className={`object-cover transition-opacity duration-500 motion-reduce:transition-none ${i === chosen ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          {/* Polite only when the reader is driving: a slideshow that spoke
              every 8 seconds would talk over the rest of the page. */}
          <figcaption aria-live={autoplay ? "off" : "polite"} className="flex items-center gap-2 text-[14px] font-semibold text-muted">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-teal" />
            {photos[chosen]?.caption}
          </figcaption>
          <button
            type="button"
            onClick={() => setAutoplay((a) => !a)}
            aria-label={autoplay ? "Pause the slideshow" : "Play the slideshow"}
            className="flex shrink-0 cursor-pointer items-center gap-[6px] rounded-full border border-card-border bg-white px-3 py-[6px] font-sans text-[13px] font-bold text-teal hover:border-teal"
          >
            <svg aria-hidden width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              {autoplay ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4l13 8-13 8z" />}
            </svg>
            {autoplay ? "Pause" : "Play"}
          </button>
        </div>
      </figure>

      <ol ref={ref} className="flex flex-col gap-3">
        {steps.map((s, i) => {
          const on = i <= lit;
          const isChosen = i === chosen;
          return (
            <li
              key={s.n}
              data-step={i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setChosen(i)}
              onClick={() => setChosen(i)}
              // The light-up delay is for the opacity only: choosing a step
              // must recolour it at once, whatever its place in the order.
              style={{
                transitionProperty: "opacity, background-color, border-color",
                transitionDelay: `${on ? i * STEP_DELAY_MS : 0}ms, 0ms, 0ms`,
                transitionDuration: `${STEP_FADE_MS}ms, 200ms, 200ms`,
              }}
              className={`relative flex cursor-pointer gap-5 overflow-hidden rounded-[16px] border border-l-4 p-5 hover:!opacity-100 hover:!delay-0 max-[600px]:gap-4 max-[600px]:p-4 ${
                on ? "opacity-100" : "opacity-40"
              } ${isChosen ? "border-card-border border-l-teal bg-lime/25" : "border-card-border border-l-transparent bg-white"}`}
            >
              {/* The step number, for the eye. A screen reader gets it from the heading. */}
              {/* The number is drawn by CSS (attr(data-n)), not as text: it is
                  decoration, and axe still counts an aria-hidden text node
                  in its contrast check (review V05). */}
              <span
                aria-hidden
                data-n={s.n.padStart(2, "0")}
                className={`w-12 shrink-0 font-sans text-[36px] font-extrabold leading-none transition-colors before:content-[attr(data-n)] ${isChosen ? "text-teal" : "text-teal/25"}`}
              />
              <div className="min-w-0">
                <h3 className="text-[18.5px] font-bold leading-[1.3] text-azure">
                  {/* The button makes the title reachable by keyboard. It only
                      changes the photo, so it reports itself as pressed. */}
                  <button
                    type="button"
                    aria-pressed={isChosen}
                    aria-controls="treat-photo"
                    onFocus={() => setChosen(i)}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left font-[inherit] text-inherit focus-visible:underline"
                  >
                    <span className="sr-only">Step {s.n}: </span>
                    {s.title}
                  </button>
                </h3>
                <p className="mt-[6px] text-[15px] leading-[1.6] text-[#37474f]">{s.body}</p>
              </div>
              {/* The slideshow's time left on this step. Drawn and timed by
                  the Web Animation above, so it is only here while it runs. */}
              {isChosen && autoplay ? (
                <span ref={barRef} aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-teal/50" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * "How we treat it" — one band for what used to be three: the three numbered
 * steps of the pathway, then the treatments as pill tabs over a white card,
 * then (`children`) links to the treatment pages. The page's own treatment
 * copy stays in its "Read more" fold, so nothing is said three times.
 */
export function HowWeTreat({
  h2, intro, steps, treatments, cta, glow, children, stepPhotos,
}: {
  h2: string;
  intro: string;
  steps: TreatmentStep[];
  treatments: Treatment[];
  /** The action under the open treatment's text. */
  cta: ReactNode;
  glow: string;
  children?: ReactNode;
  /**
   * Opt-in, one photo for each step: a white band, ruled off above and below,
   * in place of the dark one. The steps sit beside the photos
   * (`StepsWithPhoto`), and the open treatment sits in a cream card, so each
   * part still reads as its own block. `glow` is not drawn. Unset, the band
   * is unchanged.
   */
  stepPhotos?: StepPhoto[];
}) {
  const light = Boolean(stepPhotos);
  const [active, setActive] = useState(0);
  const t = treatments[active];
  if (!t) return null;
  const unconfirmed = treatments.filter((x) => UNCONFIRMED_THERAPY_LABELS.has(x.label)).map((x) => x.label);

  return (
    <section id="treatment" className={`reveal-section relative scroll-mt-[76px] overflow-hidden py-[88px] max-[600px]:py-[58px] ${light ? "border-y border-card-border bg-white text-azure" : "bg-azure text-white"}`}>
      {light ? null : <div className="absolute inset-0" style={{ background: glow }} />}
      <div className="relative mx-auto max-w-content px-6">
        <div className="mx-auto mb-[46px] max-w-[680px] text-center">
          <div className={`font-sans text-[13px] font-bold uppercase tracking-[2.5px] ${light ? "text-teal" : "text-lime"}`}>
            How We Treat It
          </div>
          <h2 className={`mt-3 text-[38px] font-light leading-[1.15] tracking-[-.2px] max-[600px]:text-[29px] ${light ? "text-azure" : "text-white"}`}>
            {h2}
          </h2>
        </div>

        {stepPhotos ? (
          <StepsWithPhoto steps={steps} photos={stepPhotos} />
        ) : (
          <div data-stagger className="mx-auto grid max-w-[1000px] grid-cols-3 gap-[26px] max-[900px]:grid-cols-1 max-[900px]:gap-6">
            {steps.map((s) => (
              <div key={s.n} className="flex gap-4 min-[901px]:flex-col min-[901px]:gap-0">
                <div className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-lime font-sans text-[19px] font-extrabold text-azure min-[901px]:mb-[16px]">
                  {s.n}
                </div>
                <div>
                  <h3 className="text-[19px] font-bold text-white">{s.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-[1.6] text-[#c9d8dc]">{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className={`mx-auto mb-6 mt-[52px] max-w-[680px] text-center text-[16.5px] leading-[1.65] max-[600px]:mt-10 ${light ? "text-[#37474f]" : "text-[#c9d8dc]"}`}>
          {intro}
        </p>

        {/* Therapies the doctors have not confirmed for promotion carry a
            review marker (NMC audit N30). */}
        {unconfirmed.length ? (
          <p className="mb-6 text-center">
            <Placeholder>
              {THERAPY_REVIEW}: {unconfirmed.join(", ")}
            </Placeholder>
          </p>
        ) : null}

        {/* Toggle buttons, not tabs: a tab list needs arrow keys and a
            labelled panel, and this has neither. aria-pressed says which
            treatment the card below shows. */}
        <div className="mb-10 flex flex-wrap justify-center gap-[10px]" role="group" aria-label="Treatments">
          {treatments.map((x, i) => (
            <button
              key={x.label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={`press cursor-pointer rounded-full border px-[20px] py-[11px] font-sans text-[14.5px] font-bold transition-colors min-[601px]:whitespace-nowrap ${
                i === active
                  ? light ? "border-azure bg-azure text-white" : "border-lime bg-lime text-ink"
                  : light ? "border-card-border bg-white text-azure hover:bg-cream" : "border-white/[.28] bg-white/[.06] text-white hover:bg-white/[.14]"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div
          className={`mx-auto grid items-center gap-9 rounded-[20px] p-9 max-[820px]:grid-cols-1 max-[600px]:p-6 ${light ? "border border-card-border bg-cream" : "bg-white shadow-card"} ${
            t.img ? "max-w-[880px] grid-cols-[1.3fr_1fr]" : "max-w-[720px] grid-cols-1"
          }`}
        >
          <div>
            <h3 className="text-[22px] font-bold text-azure">{t.title}</h3>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-body">{t.text}</p>
            {cta}
          </div>
          {t.img ? (
            <Image
              src={t.img}
              alt={t.title}
              width={420}
              height={315}
              className="w-full rounded-[14px] object-cover max-[820px]:order-first"
              sizes="(max-width:820px) 100vw, 320px"
            />
          ) : null}
        </div>

        {children}
      </div>
    </section>
  );
}

/**
 * A labelled row of up to three video cards, playing in the site's on-page
 * modal. Not a section of its own: the patient-stories section sets two of
 * these under the Google reviews, so the page has one place for proof.
 */
/** YouTube's 1280x720 frame. `thumbSrc` is the 4:3 one, with black bars on a 16:9 video. */
const wideThumbSrc = (v: VideoTestimonial) => `https://i.ytimg.com/vi/${v.id}/hq720.jpg`;

export function VideoRow({
  label, videos, compact = false, center = false,
}: {
  label: string;
  videos: VideoTestimonial[];
  /**
   * Opt-in: below 820px each card is one short row, thumbnail beside title,
   * for a row set inside article text. Three full-width cards stacked there
   * ran to about 900px on a phone. Above 820px the cards are flex columns,
   * so a one-line title does not centre its card's content against a
   * two-line one, and the thumbnail is YouTube's 16:9 frame (no black bars).
   * Unset, the cards stack as before.
   */
  compact?: boolean;
  /**
   * Opt-in: a row of one or two clips sits in the middle at the width of a
   * three-up card, instead of leaving two empty columns on its right.
   */
  center?: boolean;
}) {
  const [active, setActive] = useState<VideoTestimonial | null>(null);
  const shown = videos.slice(0, 3);
  if (!shown.length) return null;

  return (
    <div>
      {/* No label: the caller sets its own heading above the row. */}
      {label ? <h3 className={eyebrowCls}>{label}</h3> : null}
      <div
        className={`mt-5 gap-6 ${
          center ? "flex flex-wrap justify-center max-[820px]:flex-col" : "grid grid-cols-3 max-[820px]:grid-cols-1"
        } ${compact ? "max-[820px]:gap-3" : ""}`}
      >
        {shown.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setActive(v)}
            className={`hover-lift group cursor-pointer overflow-hidden rounded-[18px] border border-card-border bg-white text-left shadow-card-sm hover:shadow-card-hover ${
              center ? "w-[calc((100%-3rem)/3)] max-[820px]:w-full" : ""
            } ${
              compact ? "flex flex-col max-[820px]:flex-row max-[820px]:items-center max-[820px]:rounded-[14px]" : ""
            }`}
          >
            <span className={`relative block aspect-video overflow-hidden bg-azure ${compact ? "max-[820px]:w-[132px] max-[820px]:shrink-0" : ""}`}>
              {isInstagram(v) ? (
                <span className="flex h-full w-full items-center justify-center text-white" style={{ background: igGradient }}>
                  <InstagramGlyph size={42} />
                </span>
              ) : (
                <Image
                  src={compact ? wideThumbSrc(v) : thumbSrc(v)}
                  alt=""
                  fill
                  unoptimized
                  // A video with no 16:9 frame gets YouTube's 120x90 grey
                  // placeholder: swap to the 4:3 frame, which always exists.
                  onLoad={compact ? (e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth <= 120 && img.src !== thumbSrc(v)) img.src = thumbSrc(v);
                  } : undefined}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  sizes="(max-width:820px) 100vw, 380px"
                />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className={`flex h-14 w-14 items-center justify-center rounded-full bg-lime text-azure shadow-float ${compact ? "max-[820px]:h-9 max-[820px]:w-9" : ""}`}>
                  <PlayIcon size={22} />
                </span>
              </span>
            </span>
            <span className={`block ${compact ? "flex-1" : ""} px-5 py-[16px] text-[15px] font-bold leading-[1.45] text-azure ${compact ? "max-[820px]:px-4 max-[820px]:py-3 max-[820px]:text-[14px]" : ""}`}>
              {v.title}
            </span>
          </button>
        ))}
      </div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </div>
  );
}
