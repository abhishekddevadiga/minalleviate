import Image from "next/image";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { site } from "@/data/site";
import { mainNav } from "@/data/nav";
import { conditionDoctors } from "@/data/doctors";
import { conditionPages, placeholderSocialProof } from "@/data/conditionPages";
import { innerConditionLanes, treatmentLanes, type LaneConfig } from "@/data/conversion";
import { type InnerCondition } from "@/data/innerConditions";
import { type TreatmentPage as TreatmentData } from "@/data/treatments";
import { conditionReviews } from "@/lib/pageReviews";
import { comparisonRows, treatmentSteps as defaultSteps } from "@/data/conversionContent";
import type { InnerPageLayout } from "@/data/innerPageLayout";

import ConditionStories from "@/components/condition/ConditionStories";
import FloatingCall from "@/components/ui/FloatingCall";
import MobileCTABar from "@/components/ui/MobileCTABar";
import NabhTile from "@/components/ui/NabhTile";
import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import {
  ArticleSections, faqJsonLd, withoutDuplicateFaqSection, type ArticleSection,
} from "@/components/ui/MigratedArticle";
import BlogLinks from "@/components/condition/BlogLinks";
import Locations from "@/components/home/Locations";
import { CheckIcon, PathIcon } from "@/components/icons";
import { RedesignCallbackBar, RedesignBookButton } from "@/components/redesign/RedesignForm";
import {
  RedesignChecklist, RedesignApproach, RedesignVideoReel, RedesignFaqs,
} from "@/components/redesign/RedesignSections";
import { bookBtn, eyebrowCls, h2Cls } from "@/components/redesign/styles";

/**
 * The re-laid-out inner page.
 *
 * Two pages render it — the disc-disease sub-condition and the caudal-injection
 * procedure — from one component, because they differ only in their authored
 * content (data/innerPageLayout.ts) and in whether they carry warning signs.
 *
 * ── What is the client's mockup, and what is not ──────────────────────────
 * The LAYOUT is the mockup's: a two-column hero with the photo beside the copy
 * rather than a full-bleed banner behind it, a one-row callback bar under it,
 * a ticked symptom grid with a live result panel, pill tabs over a white card,
 * three numbered steps, a two-card comparison, a one-quote review carousel, a
 * two-card red-flag block and a plus/minus FAQ list.
 *
 * The DESIGN SYSTEM is the site's, unchanged: azure/teal/lime/cream, Fraunces
 * over Satoshi, the shared card, shadow and button treatments, and the same
 * reveal-on-scroll behaviour as every other page. Nothing here introduces a
 * colour or a typeface the rest of the site does not already use.
 *
 * The running order is the client's, not the mockup's: hero, callback bar,
 * patient videos, what it is, symptom checker, how we diagnose / what happens,
 * our approach, how non-surgical works, non-surgical vs surgery, our doctors,
 * reviews, when to see a doctor, doctor videos, FAQs, closing CTA.
 */

export type RedesignSource =
  | { kind: "condition"; data: InnerCondition }
  | { kind: "treatment"; data: TreatmentData };

// Shared with the condition pages, so a reader moving between them sees the
// same dark bands lit the same way.
const condGlow =
  "radial-gradient(800px 400px at 85% 0%, rgba(210,251,164,.14), transparent 60%), radial-gradient(700px 400px at 0% 100%, rgba(58,129,145,.26), transparent 55%)";
const ctaGlow = "radial-gradient(600px 300px at 50% 120%, rgba(210,251,164,.16), transparent 60%)";

/** Render copy with **important words** emphasised in the lime accent. */
function withHighlights(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-bold text-lime">{part.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/**
 * Highlighter-pen emphasis on one word of a heading. Lime as *text* is
 * unreadable on white, so on light sections the accent goes behind the word.
 */
function highlightWord(text: string, words: string[]) {
  const word = words.find((w) => text.includes(w));
  if (!word) return text;
  const [before, ...rest] = text.split(word);
  return (
    <>
      {before}
      <mark className="box-decoration-clone rounded-[6px] bg-lime px-[7px] text-azure">{word}</mark>
      {rest.join(word)}
    </>
  );
}

export default function RedesignInnerPage({
  page,
  layout,
}: {
  page: RedesignSource;
  layout: InnerPageLayout;
}) {
  const { kind, data } = page;
  const { slug, name, title, metaDesc, img, imgWidth, imgHeight } = data;
  const parent = data.parent!;
  const hub = conditionPages[layout.hubSlug];

  const dropFaqs = new Set(layout.omitFaqs ?? []);
  const faqs = data.faqs.filter((f) => !dropFaqs.has(f.q));

  const lanes: LaneConfig =
    kind === "condition" ? innerConditionLanes(slug, name, parent) : treatmentLanes(slug, name);

  const social = placeholderSocialProof(layout.stories.label);
  const { hero } = layout;
  const warnings = layout.warnings === false ? undefined : (layout.warnings ?? hub.warnings);
  const treatments = layout.approach.treatments ?? hub.approach.treatments;
  const steps = layout.treatmentSteps ?? hub.treatmentSteps ?? defaultSteps;
  /**
   * Reviews from the master sheet, picked on the server: the hub's own first,
   * then generic praise. Three, because the band below sets them as a single
   * row of three cards.
   */
  const reviews = conditionReviews(layout.hubSlug).map((r) => ({ name: r.name, quote: r.text }));
  /**
   * The page's own opening paragraphs, used beside the diagram when the layout
   * authors no bullets of its own.
   */
  const usesLead = !layout.anatomy.bullets?.length;
  const leadParagraphs = usesLead
    ? data.sections.filter((s) => !s.heading).flatMap((s) => s.paragraphs ?? [])
    : [];

  /**
   * The rest of the page's published copy, kept in full.
   *
   * Dropped from it: the source's own FAQ block (the accordion carries it), the
   * headings promoted into a designed band above, and — where The Basics is
   * built from them — the opening paragraphs, so they are not printed twice.
   */
  const omit = new Set(layout.article.omitHeadings ?? []);
  const articleSections = withoutDuplicateFaqSection(data.sections as ArticleSection[], faqs).filter(
    (s) => !(usesLead && !s.heading) && !(s.heading && omit.has(s.heading)),
  );

  const jsonLd: Record<string, unknown>[] = [
    kind === "condition"
      ? {
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: title,
          description: metaDesc,
          url: `https://alleviatepainclinic.com/${parent}/${slug}/`,
          about: { "@type": "MedicalCondition", name },
          provider: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
        }
      : {
          "@context": "https://schema.org",
          "@type": "MedicalProcedure",
          name,
          description: metaDesc,
          url: `https://alleviatepainclinic.com/${parent}/${slug}/`,
          provider: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
        },
  ];
  if (faqs.length) jsonLd.push(faqJsonLd(faqs));

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}

      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header
          nav={mainNav}
          activeLabel={kind === "condition" ? "Conditions" : "Treatments"}
          lanes={lanes}
          topVariant="condition"
        />

        <main>
          {/* ── HERO — the mockup's two columns, in the site's azure. No
              `reveal-section`: it is in view on load, so fading it in only
              delays the LCP paint behind the bundle. ─────────────────────── */}
          <section className="relative overflow-hidden bg-azure text-white">
            <div className="absolute inset-0" style={{ background: condGlow }} />
            <div className="relative mx-auto grid max-w-content grid-cols-[1.1fr_.9fr] items-center gap-14 px-6 py-16 max-[900px]:grid-cols-1 max-[900px]:gap-9 max-[600px]:py-12">
              <div data-stagger>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-[#e9f1f0]">
                  <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                  {hero.eyebrow}
                </div>
                <h1 className="mt-4 text-[43px] font-thin leading-[1.08] tracking-[-.2px] max-[600px]:text-[34px]">
                  {hero.h1}
                </h1>
                <p className="mt-4 max-w-[520px] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                  One coordinated team of specialists across{" "}
                  <span className="font-semibold text-white">{site.clinicList.length} clinics in Bangalore</span> —
                  treating pain at its <span className="font-semibold text-lime">root</span>, without surgery.
                </p>

                <div className="mt-6 flex flex-col gap-[10px]">
                  {hero.points.map((p) => (
                    <div key={p} className="flex items-start gap-[10px] text-[15.5px] leading-[1.5]">
                      <span className="mt-[2px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-lime/20 text-lime">
                        <CheckIcon size={14} />
                      </span>
                      <span>{withHighlights(p)}</span>
                    </div>
                  ))}
                </div>

                <RedesignBookButton
                  concernDefault={layout.concernDefault}
                  location="hero"
                  className={`${bookBtn} mt-7 max-[600px]:w-full`}
                >
                  Book Your Consultation
                </RedesignBookButton>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-3 rounded-[14px] border border-white/[.18] bg-white/10 px-[16px] py-[11px] max-[600px]:px-4 max-[600px]:py-3">
                    <Stars size={24} value={Number(social.rating)} color={STAR_GOLD} />
                    <div className="leading-tight">
                      <div className="font-sans text-[26px] font-extrabold text-white max-[600px]:text-[22px]">
                        {social.rating}<span className="text-[18px] font-bold text-[#c9d8dc]">/5</span>
                      </div>
                      <div className="text-[13px] text-[#e9f1f0] max-[600px]:text-[12px]">
                        {social.reviewCount} Google reviews
                      </div>
                    </div>
                  </div>
                  <NabhTile />
                </div>
              </div>

              {hero.photo ? (
                <Image
                  src={hero.photo}
                  alt={`Alleviate specialist explaining ${name.toLowerCase()} to a patient`}
                  width={640}
                  height={480}
                  priority
                  className="aspect-[4/3] w-full rounded-[20px] object-cover shadow-hero"
                  sizes="(max-width:900px) 100vw, 520px"
                />
              ) : null}
            </div>
          </section>

          {/* ── REQUEST A CALLBACK — the mockup's one-row bar ─────────────── */}
          <RedesignCallbackBar concernDefault={layout.concernDefault} />

          {/* ── HAPPY PATIENT VIDEOS ─────────────────────────────────────── */}
          <RedesignVideoReel
            eyebrow="From Real Patients"
            title={
              <>
                <span className="text-teal">Hear It</span>{" "}
                <span className="text-azure">From People We&apos;ve Treated</span>
              </>
            }
            videos={hub.videoTestimonials ?? []}
          />

          {/* ── THE BASICS ───────────────────────────────────────────────── */}
          <section id="about" className="reveal-section scroll-mt-[76px] bg-cream py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto grid max-w-content grid-cols-[.9fr_1.1fr] items-center gap-14 px-6 max-[900px]:grid-cols-1 max-[900px]:gap-9">
              {img ? (
                <Image
                  src={img}
                  alt={`${name} diagram`}
                  width={imgWidth ?? 780}
                  height={imgHeight ?? 560}
                  className="w-full rounded-[20px] bg-white shadow-card"
                  sizes="(max-width:900px) 100vw, 440px"
                />
              ) : null}
              <div>
                <div className={eyebrowCls}>{layout.anatomy.eyebrow}</div>
                <h2 className={h2Cls}>{layout.anatomy.h2}</h2>
                <div className="mt-[18px] flex flex-col gap-[14px]">
                  {layout.anatomy.bullets?.length
                    ? layout.anatomy.bullets.map((b) => (
                        <div key={b} className="flex items-start gap-3">
                          <span className="mt-[2px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                            <CheckIcon size={15} />
                          </span>
                          <span className="text-[15.5px] leading-[1.65] text-body">{b}</span>
                        </div>
                      ))
                    : leadParagraphs.map((t) => (
                        <p key={t.slice(0, 40)} className="text-[15.5px] leading-[1.65] text-body">{t}</p>
                      ))}
                </div>
              </div>
            </div>
          </section>

          {/* ── SYMPTOM CHECKER ──────────────────────────────────────────── */}
          <RedesignChecklist
            eyebrow={layout.checklist.eyebrow}
            h2={layout.checklist.h2}
            intro={layout.checklist.intro}
            items={layout.checklist.items}
            concernDefault={layout.concernDefault}
            resultLead={
              kind === "condition"
                ? `This pattern is common with ${name.toLowerCase()}. A specialist can confirm it in one visit.`
                : "That is the pattern this procedure is used for. A specialist can confirm it in one visit."
            }
          />

          {/* ── IN DEPTH — the page's own long-form copy ─────────────────── */}
          {/* Set in one column directly under the checklist: a reader who has
              just recognised their symptoms there is the one who wants the
              detail, so it follows the question rather than closing the page. */}
          {articleSections.length ? (
            <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-[860px] px-6">
                <div className="mb-10 text-center">
                  <div className={eyebrowCls}>{layout.article.eyebrow}</div>
                  <h2 className={h2Cls}>{layout.article.h2}</h2>
                </div>
                <div className="flex flex-col gap-10">
                  <ArticleSections sections={articleSections} />
                </div>
              </div>
            </section>
          ) : null}

          {/* ── THE LADDER — how we diagnose it, or how the procedure runs.
              Numbered rows rather than the three circles further down, so the
              two numbered sections do not read as one repeated. ──────────── */}
          {/* Cream when the checklist is what precedes it, white when the
              In Depth band above does — either way the two do not run together. */}
          <section
            className={`reveal-section py-[84px] max-[600px]:py-[58px] ${
              articleSections.length ? "bg-white" : "bg-cream"
            }`}
          >
            <div className="mx-auto max-w-[1000px] px-6">
              <div className="mx-auto mb-[46px] max-w-[640px] text-center">
                <div className={eyebrowCls}>{layout.process.eyebrow}</div>
                <h2 className={h2Cls}>{layout.process.h2}</h2>
              </div>
              <div className="flex flex-col">
                {layout.process.steps.map((s) => (
                  <div key={s.num} className="flex items-start gap-6 border-b border-[#ebe8de] py-[22px] last:border-b-0">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-lime font-sans text-[20px] font-extrabold text-azure">
                      {s.num}
                    </div>
                    <div>
                      <h3 className="text-[20px] font-bold text-azure">{s.title}</h3>
                      <p className="mt-[6px] text-[16px] leading-[1.65] text-body">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── OUR APPROACH — the mockup's pill tabs ─────────────────────── */}
          <RedesignApproach
            h2={layout.approach.h2}
            intro="Tap a treatment to see how it works."
            treatments={treatments}
            concernDefault={layout.concernDefault}
            glow={condGlow}
          />

          {/* ── HOW NON-SURGICAL TREATMENT WORKS — three numbered steps ───── */}
          <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <div className="mx-auto mb-[52px] max-w-[680px] text-center">
                <div className={eyebrowCls}>Our Process</div>
                <h2 className={h2Cls}>How Non-Surgical Treatment Works</h2>
              </div>
              <div data-stagger className="grid grid-cols-3 gap-[26px] max-[900px]:grid-cols-1">
                {steps.map((s) => (
                  <div key={s.n}>
                    <div className="mb-[18px] flex h-[52px] w-[52px] items-center justify-center rounded-full bg-azure font-sans text-[20px] font-extrabold text-lime">
                      {s.n}
                    </div>
                    <h3 className="text-[20px] font-bold text-azure">{s.title}</h3>
                    <p className="mt-2 text-[15.5px] leading-[1.6] text-body">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── NON-SURGICAL VS SURGERY — the mockup's two cards ──────────── */}
          <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <div className="mx-auto mb-[46px] max-w-[680px] text-center">
                <div className={eyebrowCls}>Why Non-Surgical</div>
                <h2 className={h2Cls}>Non-Surgical Care vs Surgery</h2>
              </div>
              <div className="mx-auto grid max-w-[880px] grid-cols-2 gap-6 max-[820px]:grid-cols-1">
                <div className="rounded-[20px] bg-azure p-9 shadow-card max-[600px]:p-6">
                  <div className="mb-6 font-display text-[20px] font-medium text-white">Alleviate — Non-Surgical</div>
                  <div className="flex flex-col gap-4">
                    {comparisonRows.map((r) => (
                      <div key={r.label} className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#e5efec]">
                        <span className="mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-lime/20 text-lime">
                          <CheckIcon size={14} />
                        </span>
                        <span><span className="font-semibold text-white">{r.label}:</span> {r.nonSurgical}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[20px] border border-card-border bg-white p-9 max-[600px]:p-6">
                  <div className="mb-6 font-display text-[20px] font-medium text-azure">Traditional Surgery</div>
                  <div className="flex flex-col gap-4">
                    {comparisonRows.map((r) => (
                      <div key={r.label} className="flex items-start gap-3 text-[15px] leading-[1.5] text-body">
                        <span aria-hidden className="mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#f0ece2] text-[#8a9499]">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                            <path d="M18 6 6 18M6 6l12 12" />
                          </svg>
                        </span>
                        <span><span className="font-semibold text-azure">{r.label}:</span> {r.surgery}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="mt-6 text-center text-[14px] text-muted">
                Suitability depends on your diagnosis. Your specialist will advise the safest, effective option for you.
              </p>
            </div>
          </section>

          {/* ── OUR DOCTORS ──────────────────────────────────────────────── */}
          <section id="team" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <div className="mx-auto mb-[46px] max-w-[680px] text-center">
                <div className={eyebrowCls}>The Team</div>
                <h2 className={h2Cls}>{highlightWord("Our Doctors", ["Doctors"])}</h2>
              </div>
              <div data-stagger className="grid grid-cols-4 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                {conditionDoctors.map((d) => (
                  <div key={d.name} className="hover-lift overflow-hidden rounded-[18px] border border-card-border bg-white shadow-card-sm">
                    {d.img ? (
                      <Image
                        src={d.img}
                        alt={d.name}
                        width={360}
                        height={360}
                        className="aspect-square w-full bg-cream object-cover object-top"
                        sizes="(max-width:600px) 100vw, (max-width:900px) 50vw, 280px"
                      />
                    ) : (
                      <div className="aspect-square w-full bg-cream" />
                    )}
                    <div className="px-5 py-[18px]">
                      <h3 className="text-[17px] font-bold leading-[1.3] text-azure">{d.name}</h3>
                      <p className="mt-[6px] text-[13.5px] leading-[1.5] text-muted">{d.quals}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── TESTIMONIALS — the site's own Success Stories band, three
              across, rather than a layout of this page's own. ─────────────── */}
          {reviews.length ? (
            <ConditionStories
              label={layout.stories.label}
              social={{
                ...social,
                testimonials: reviews.map((r) => ({ name: r.name, quote: r.quote, source: "google" as const })),
              }}
            />
          ) : null}

          {/* ── WHEN TO SEE A DOCTOR — the mockup's two cards ─────────────── */}
          {warnings ? (
            <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-content px-6">
                <div className="mx-auto mb-[46px] max-w-[680px] text-center">
                  <div className={eyebrowCls}>Warning Signs</div>
                  <h2 className={h2Cls}>{highlightWord(warnings.h2, ["Doctor", "Specialist"])}</h2>
                </div>
                <div className="mx-auto grid max-w-[980px] grid-cols-2 gap-6 max-[820px]:grid-cols-1">
                  {/* The mockup splits these into two cards — the emergency red
                      flags, and the rest. Same split, read off `urgent`. */}
                  {([true, false] as const).map((urgent) => {
                    const items = warnings.items.filter((w) => Boolean(w.urgent) === urgent);
                    if (!items.length) return null;
                    return (
                      <div
                        key={String(urgent)}
                        className={`rounded-[18px] border border-l-4 p-8 max-[600px]:p-6 ${
                          urgent ? "border-alert/25 border-l-alert bg-alert-tint" : "border-card-border border-l-lime bg-cream"
                        }`}
                      >
                        <div className="mb-5 flex items-center gap-[10px]">
                          <span className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${urgent ? "bg-alert text-white" : "bg-lime/60 text-azure"}`}>
                            <PathIcon path={items[0].icon} size={18} strokeWidth={2} />
                          </span>
                          <span className={`font-sans text-[13px] font-bold uppercase tracking-[1.4px] ${urgent ? "text-alert" : "text-azure"}`}>
                            {urgent ? "Seek emergency care" : "Book a consultation soon"}
                          </span>
                        </div>
                        <div className="flex flex-col gap-3">
                          {items.map((w) => (
                            <div key={w.text} className="flex items-start gap-3">
                              <span className={`mt-[7px] h-[6px] w-[6px] shrink-0 rounded-full ${urgent ? "bg-alert" : "bg-teal"}`} />
                              <span className="text-[15px] font-semibold leading-[1.5] text-[#37474f]">{w.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}

          {/* ── VIDEOS FROM OUR DOCTORS ──────────────────────────────────── */}
          {/* The reviews above sit on cream. Where the page has warning signs
              the white band between them keeps the two apart; on a procedure
              page, which has none, this reel is what has to alternate. */}
          <RedesignVideoReel
            eyebrow="From Our Specialists"
            title={
              <>
                <span className="text-teal">Listen</span>{" "}
                <span className="text-azure">From Our Doctors</span>
              </>
            }
            videos={data.videos ?? []}
            tone={kind === "condition" ? "white" : warnings ? "cream" : "white"}
          />

          {/* ── LOCATIONS, THEN BLOG LINKS — the client's order, 21 Nov 2026 ─ */}
          {kind === "condition" ? (
            <>
              <Locations />
              <BlogLinks hubSlug={layout.hubSlug} name={name} />
            </>
          ) : null}

          {/* ── FAQs ─────────────────────────────────────────────────────── */}
          {/* Same alternation problem as the reel above, one section further on. */}
          <RedesignFaqs faqs={faqs} tone={kind === "condition" ? "cream" : warnings ? "white" : "cream"} />

          {/* ── CLOSING CTA ──────────────────────────────────────────────── */}
          <section
            id="book"
            className="reveal-section relative scroll-mt-[76px] overflow-hidden bg-azure py-[80px] text-center text-white max-[600px]:py-[58px]"
          >
            <div className="absolute inset-0" style={{ background: ctaGlow }} />
            <div className="relative mx-auto max-w-[720px] px-6">
              <h2 className="text-[38px] font-light leading-[1.15] tracking-[-.2px] text-white max-[600px]:text-[29px]">
                {layout.cta.h2}
              </h2>
              <p className="mx-auto mt-4 max-w-[540px] text-[16.5px] leading-[1.65] text-[#c9d8dc]">
                {layout.cta.subhead}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-[14px]">
                <RedesignBookButton concernDefault={layout.concernDefault} location="final_cta" className={bookBtn}>
                  Book Your Consultation
                </RedesignBookButton>
                <a
                  href={site.phoneHref}
                  className="press inline-flex items-center justify-center rounded-[11px] border border-white/40 px-8 py-[15px] font-sans text-[16px] font-bold text-white hover:bg-white/10"
                >
                  Call {site.phone}
                </a>
              </div>
            </div>
          </section>
        </main>

        <Footer activeCondition={hub.breadcrumb === "Back & Spine Pain" ? "Back & Spine" : hub.breadcrumb} />
        <FloatingCall page={lanes.page} />
        <MobileCTABar concernDefault={layout.concernDefault} lanes={lanes} />
      </div>
    </>
  );
}
