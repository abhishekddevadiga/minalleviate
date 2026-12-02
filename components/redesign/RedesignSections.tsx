"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import type { VideoTestimonial, Treatment } from "@/data/conditionPages";
import VideoModal, { PlayIcon, InstagramGlyph, igGradient, isInstagram, thumbSrc } from "@/components/ui/VideoModal";
import { CheckIcon } from "@/components/icons";
import { RedesignBookButton } from "@/components/redesign/RedesignForm";
import { bookBtn, eyebrowCls, h2Cls } from "@/components/redesign/styles";

/**
 * The interactive bands of the re-laid-out inner pages.
 *
 * Layouts are the client's mockup — the ticked symptom grid with a live result
 * panel, the pill tabs over a white card, the one-quote review carousel, the
 * plus/minus FAQ list. Styling throughout is the site's own design system.
 */

/**
 * The symptom checker. Ticking cards updates the panel beneath with how many
 * matched and what that usually points to — the mockup's own three states.
 */
export function RedesignChecklist({
  eyebrow, h2, intro, items, concernDefault, cta, resultLead,
}: {
  eyebrow: string;
  h2: string;
  intro?: string;
  items: string[];
  /** The concern the book button pre-selects. Ignored when `cta` is given. */
  concernDefault?: string;
  /** The panel's action, in place of the book button (the v2 landing body). */
  cta?: ReactNode;
  /**
   * What a strong match points to. A condition page names the condition; a
   * procedure page says the procedure is worth discussing.
   */
  resultLead: string;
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
    <section id="symptoms" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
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
              className={`flex cursor-pointer items-start gap-3 rounded-[14px] border p-[18px] transition-colors ${
                checked[i] ? "border-teal bg-mint/60" : "border-card-border bg-white"
              }`}
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => setChecked((c) => c.map((v, j) => (j === i ? !v : v)))}
                className="sr-only"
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

        <div className="mt-9 flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-azure px-9 py-8 max-[600px]:px-6">
          <div>
            <div className="font-display text-[22px] font-medium text-white max-[600px]:text-[20px]">{heading}</div>
            <div className="mt-2 max-w-[400px] text-[15px] leading-[1.55] text-[#c9d8dc]">{body}</div>
          </div>
          {cta ?? (
            <RedesignBookButton
              concernDefault={concernDefault ?? ""}
              location="symptom_checklist"
              className={`${bookBtn} whitespace-nowrap max-[600px]:w-full`}
            >
              Book a Consultation
            </RedesignBookButton>
          )}
        </div>
      </div>
    </section>
  );
}

/** The treatment tabs on the dark band — pills above, a white card below. */
export function RedesignApproach({
  h2, intro, treatments, concernDefault, glow,
}: {
  h2: string;
  intro: string;
  treatments: Treatment[];
  concernDefault: string;
  glow: string;
}) {
  const [active, setActive] = useState(0);
  const t = treatments[active];
  if (!t) return null;

  return (
    <section id="treatment" className="reveal-section relative scroll-mt-[76px] overflow-hidden bg-azure py-[88px] text-white max-[600px]:py-[58px]">
      <div className="absolute inset-0" style={{ background: glow }} />
      <div className="relative mx-auto max-w-content px-6">
        <div className="mx-auto mb-10 max-w-[680px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-lime">
            Simple, Proven, Non-Surgical
          </div>
          <h2 className="mt-3 text-[38px] font-light leading-[1.15] tracking-[-.2px] text-white max-[600px]:text-[29px]">
            {h2}
          </h2>
          <p className="mt-4 text-[16.5px] leading-[1.65] text-[#c9d8dc]">{intro}</p>
        </div>

        <div className="mb-10 flex flex-wrap justify-center gap-[10px]" role="tablist" aria-label="Treatments">
          {treatments.map((x, i) => (
            <button
              key={x.label}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`press cursor-pointer whitespace-nowrap rounded-full border px-[20px] py-[11px] font-sans text-[14.5px] font-bold transition-colors ${
                i === active
                  ? "border-lime bg-lime text-ink"
                  : "border-white/[.28] bg-white/[.06] text-white hover:bg-white/[.14]"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>

        <div className="mx-auto grid max-w-[880px] grid-cols-[1.3fr_1fr] items-center gap-9 rounded-[20px] bg-white p-9 shadow-card max-[820px]:grid-cols-1 max-[600px]:p-6">
          <div>
            <h3 className="text-[22px] font-bold text-azure">{t.title}</h3>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-body">{t.text}</p>
            <RedesignBookButton
              concernDefault={concernDefault}
              location="treatment_tab"
              className="mt-6 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-sans text-[14.5px] font-bold text-teal hover:underline"
            >
              Discuss this treatment →
            </RedesignBookButton>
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
      </div>
    </section>
  );
}

/** Video cards, three across, playing in the site's on-page modal. */
export function RedesignVideoReel({
  eyebrow, title, videos, tone = "white",
}: {
  eyebrow: string;
  title: React.ReactNode;
  videos: VideoTestimonial[];
  tone?: "white" | "cream";
}) {
  const [active, setActive] = useState<VideoTestimonial | null>(null);
  const shown = videos.slice(0, 3);
  if (!shown.length) return null;

  return (
    <section className={`reveal-section py-[84px] max-[600px]:py-[58px] ${tone === "cream" ? "bg-cream" : "bg-white"}`}>
      <div className="mx-auto max-w-content px-6">
        <div className="mx-auto mb-[46px] max-w-[680px] text-center">
          <div className={eyebrowCls}>{eyebrow}</div>
          <h2 className="mt-3 text-[40px] font-light tracking-[-.2px] max-[600px]:text-[29px]">{title}</h2>
        </div>

        <div className="grid grid-cols-3 gap-6 max-[820px]:grid-cols-1">
          {shown.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActive(v)}
              className="hover-lift group cursor-pointer overflow-hidden rounded-[18px] border border-card-border bg-white text-left shadow-card-sm hover:shadow-card-hover"
            >
              <span className="relative block aspect-video overflow-hidden bg-azure">
                {isInstagram(v) ? (
                  <span className="flex h-full w-full items-center justify-center text-white" style={{ background: igGradient }}>
                    <InstagramGlyph size={42} />
                  </span>
                ) : (
                  <Image
                    src={thumbSrc(v)}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width:820px) 100vw, 380px"
                  />
                )}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lime text-azure shadow-float">
                    <PlayIcon size={22} />
                  </span>
                </span>
              </span>
              <span className="block px-5 py-[16px] text-[15px] font-bold leading-[1.45] text-azure">{v.title}</span>
            </button>
          ))}
        </div>
      </div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </section>
  );
}

/** The FAQ accordion — one open at a time, the first open on load. */
export function RedesignFaqs({
  faqs,
  tone = "white",
}: {
  faqs: { q: string; a: string; bullets?: string[] }[];
  tone?: "white" | "cream";
}) {
  const [open, setOpen] = useState(0);
  if (!faqs.length) return null;

  return (
    <section
      id="faq"
      className={`reveal-section scroll-mt-[76px] py-[84px] max-[600px]:py-[58px] ${tone === "cream" ? "bg-cream" : "bg-white"}`}
    >
      <div className="mx-auto max-w-[860px] px-6">
        <h2 className={`${h2Cls} mb-10 text-center`}>Frequently Asked Questions</h2>
        {faqs.map((f, i) => (
          <div key={f.q} className="border-b border-card-border">
            <button
              type="button"
              onClick={() => setOpen((n) => (n === i ? -1 : i))}
              aria-expanded={open === i}
              className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-1 py-[22px] text-left font-sans text-[16.5px] font-bold text-azure"
            >
              <span>{f.q}</span>
              <span
                aria-hidden
                className={`shrink-0 text-[22px] font-normal text-teal transition-transform duration-150 ${open === i ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>
            {open === i && (
              <div className="pb-[22px] pr-8">
                <p className="text-[15.5px] leading-[1.65] text-body">{f.a}</p>
                {f.bullets?.length ? (
                  <ul className="mt-3 flex list-disc flex-col gap-2 pl-5">
                    {f.bullets.map((b) => (
                      <li key={b} className="text-[15.5px] leading-[1.65] text-body">{b}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
