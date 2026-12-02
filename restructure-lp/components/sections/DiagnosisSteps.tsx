"use client";

import Image from "next/image";
import { AiMark, isAiImage } from "@/components/ui/AiMark";
import { useEffect, useRef, useState } from "react";
import type { DiagnosisStep } from "@/restructure-lp/data/conditionPages";
import { PathIcon } from "@/restructure-lp/components/icons";

/**
 * The icon and the clinic photograph for each diagnosis step, by its title.
 * Every page has the same five titles (data/conditionPages.ts). The photos
 * are from the Sadashivanagar shoot (scripts/build-clinic-photos.mjs).
 */
export const STEP_ART: Record<string, { icon: string; img: string; alt: string }> = {
  "Clinical History": {
    // A clipboard with a list: the history the doctor writes down.
    icon: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
    img: "/images/clinic/diagnosis-history-square.webp",
    alt: "A doctor taking notes as a patient talks with her across the desk",
  },
  "Physical Examination": {
    // A hand: the doctor examines with the hands, joint by joint.
    icon: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-6-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
    img: "/images/clinic/diagnosis-examination-square.webp",
    alt: "A doctor examining the leg of a patient lying on a couch",
  },
  "Neurological Assessment": {
    // A brain: the nerves, the reflexes and the strength. It was a lightning
    // bolt, which the client said had nothing to do with the text.
    icon: '<path d="M12 5a3 3 0 1 0-6 .13 4 4 0 0 0-2.52 5.77 4 4 0 0 0 .55 6.59A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 6 .13 4 4 0 0 1 2.52 5.77 4 4 0 0 1-.55 6.59A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/>',
    img: "/images/clinic/diagnosis-strength-test-square.webp",
    alt: "A physiotherapist watching a patient hold a balance and strength test",
  },
  "Special Tests": {
    // A scan frame with a lens: a test that looks for the cause.
    icon: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="m16 16-1.9-1.9"/>',
    img: "/images/clinic/diagnosis-scan-screen-square.webp",
    alt: "An ultrasound scan on the screen of the clinic's ultrasound machine",
  },
  "Imaging Studies": {
    // A screen with an image on it: the X-ray or scan the doctor reads.
    icon: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="m6 13 3-3 2 2 3-3 4 4"/>',
    img: "/images/clinic/diagnosis-c-arm-square.webp",
    alt: "The C-arm X-ray machine and its monitor in the procedure room",
  },
};

/**
 * One step's card text, for every diagnosis design (this one and
 * variants/bands/DiagnosisPinned.tsx). The icon, the number and the title in
 * one row, and the text under them at the card's full width. The icon was a
 * column of its own, which left a 60px strip down the left of every card
 * empty below it, and a 13px "01" read as a footnote beside a 17px title
 * (the user's review of 27 Oct 2026). The number is now larger than the
 * title, bold, in teal, so it reads as the step it is.
 */
export function StepCardBody({ step, on, fold }: { step: DiagnosisStep; on: boolean; fold?: boolean }) {
  const art = STEP_ART[step.title];
  const text = <span className="block pt-[10px] text-[15px] leading-[1.6] text-[#33474e]">{step.text}</span>;
  return (
    <>
      <span className="flex items-center gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] transition-colors ${on ? "bg-teal text-white" : "bg-mint text-teal"}`}
        >
          {art && <PathIcon path={art.icon} size={21} strokeWidth={1.8} />}
        </span>
        {/* Larger than the title: Satoshi's figures are slim, and at the
            title's size the "01" still read lighter than the words. */}
        <span className="font-sans text-[24px] font-bold leading-none tracking-[-.5px] text-teal">
          {step.num}
        </span>
        <span className="font-sans text-[18px] font-bold leading-[1.25] text-azure">{step.title}</span>
      </span>
      {fold === undefined ? (
        text
      ) : (
        // `fold`: above 900px the text closes to the title row, by the
        // grid-rows 0fr/1fr trick, so the height animates without a measure.
        <span className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 ${fold ? "min-[901px]:grid-rows-[0fr]" : "grid-rows-[1fr]"}`}>
          <span className="overflow-hidden">{text}</span>
        </span>
      )}
    </>
  );
}

/**
 * The diagnosis steps beside a photograph from the clinic that changes with
 * the step, and an icon that matches each step's text (call of 19 Oct 2026).
 * The steps are listed in full.
 *
 * The call asked for a ring of steps with the photograph in the middle. A
 * round photograph cut away most of each scene, so the photograph is a
 * rounded square, whole, and five bars across its top show the steps done.
 *
 * Scroll moves it, not a timer. The step whose text crosses the middle of the
 * screen is the current one, so the photograph follows the reader. The client
 * did not want the autoplay loop of the earlier design ("like a GIF" on a
 * phone). Pointing at a step, or focusing it, also makes it current.
 *
 * On a phone the steps are a row of cards under the photograph. A swipe moves
 * to the next step, and the photograph follows.
 */
export default function DiagnosisSteps({ steps }: { steps: DiagnosisStep[] }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const rows = Array.from(ol.querySelectorAll<HTMLElement>("[data-step]"));
    // A wide screen: the step that crosses a thin band across the middle of
    // the screen is the one being read. A phone: the steps are a row that
    // the visitor swipes, and the card that fills most of the row is current.
    // Both are the visitor's own scroll, never a timer.
    const phone = matchMedia("(max-width: 900px)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      phone ? { root: ol, threshold: 0.6 } : { rootMargin: "-45% 0px -45% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  const current = steps[active];
  const currentArt = current && STEP_ART[current.title];
  // A step with a pair of photos (the back page's SI joint ultrasound) needs
  // a frame taller than a square: two 1.87:1 scans stacked. The frame is the
  // same for every step, so the page does not jump when the step changes.
  const paired = steps.some((s) => s.photo?.imgs);
  const pairShown = Boolean(current?.photo?.imgs);

  return (
    <div className="mt-10 grid grid-cols-[420px_1fr] items-center gap-14 max-[900px]:mt-8 max-[900px]:grid-cols-1 max-[900px]:gap-6">
      {/* --- The photograph --- */}
      <div
        className={`relative mx-auto ${paired ? "aspect-[420/456]" : "aspect-square"} w-full max-w-[420px] overflow-hidden rounded-[24px] bg-mint shadow-card max-[900px]:max-w-[360px]`}
        aria-hidden
      >
        {steps.map((s, i) => {
          const art = STEP_ART[s.title];
          if (s.photo?.imgs)
            return (
              <span
                key={s.title}
                className={`absolute inset-0 grid grid-rows-2 gap-1 bg-black motion-safe:transition-opacity motion-safe:duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
              >
                {s.photo.imgs.map((p) => (
                  <span key={p.img} className="relative block">
                    <Image src={p.img} alt={p.alt} fill sizes="(max-width: 900px) 360px, 420px" className="object-cover" />
                  </span>
                ))}
              </span>
            );
          return (
            art && (
              <Image
                key={s.title}
                src={s.photo?.img ?? art.img}
                alt=""
                fill
                sizes="(max-width: 900px) 360px, 420px"
                className={`object-cover motion-safe:transition-opacity motion-safe:duration-500 ${i === active ? "opacity-100" : "opacity-0"}`}
              />
            )
          );
        })}

        {/* A shade at the top and the foot, so the bars and the label read on
            any photograph. */}
        {/* Not on the scan pair: the shade would dim the scan's labels. */}
        {!pairShown && (
          <>
            <span className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />
          </>
        )}

        {/* The steps done, one bar each. */}
        <span className="absolute inset-x-4 top-4 flex gap-[6px]">
          {steps.map((s, i) => (
            <span
              key={s.num}
              className={`h-[5px] flex-1 rounded-full transition-colors duration-300 ${i <= active ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </span>

        {/* Above the step's name on a wide screen, which covers the foot. */}
        {current && isAiImage(current.photo?.img ?? currentArt?.img ?? "") && <AiMark place="bottom-2 left-2 min-[901px]:bottom-[84px] min-[901px]:left-4" />}

        {/* The current step, named on the photograph. Not on a phone: the
            step's card sits right under it there. */}
        {current && !pairShown && (
          <span className="absolute bottom-4 left-4 right-4 flex max-[900px]:hidden items-center gap-3 rounded-[14px] bg-white/95 px-3 py-[10px] shadow-card-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-teal text-white">
              {currentArt && <PathIcon path={currentArt.icon} size={19} strokeWidth={1.8} />}
            </span>
            <span className="font-sans text-[15px] font-bold text-azure">
              <span className="mr-2 text-teal">{current.num}</span>
              {current.title}
            </span>
          </span>
        )}
      </div>

      {/* --- The steps, in full --- */}
      {/* A phone: a row of cards to swipe, one step each, under the
          photograph. So the photograph and the step it shows are on the
          screen together. */}
      <ol
        ref={list}
        className="flex flex-col gap-1 max-[900px]:-mx-6 max-[900px]:snap-x max-[900px]:snap-mandatory max-[900px]:flex-row max-[900px]:gap-3 max-[900px]:overflow-x-auto max-[900px]:px-6 max-[900px]:pb-2 max-[900px]:[scrollbar-width:none]"
      >
        {steps.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.num} data-step={i} className="max-[900px]:w-[86%] max-[900px]:shrink-0 max-[900px]:snap-center">
              <button
                type="button"
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`block w-full rounded-[16px] border px-4 py-[14px] text-left transition-colors ${on ? "border-teal/30 bg-white shadow-card-sm" : "border-transparent max-[900px]:border-card-border max-[900px]:bg-white/60"} max-[900px]:h-full`}
              >
                <StepCardBody step={s} on={on} />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
