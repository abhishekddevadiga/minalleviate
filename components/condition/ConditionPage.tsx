import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LandingHeader from "@/components/layout/LandingHeader";
import LandingFooter from "@/components/layout/LandingFooter";
import { site } from "@/data/site";
import { mainNav } from "@/data/nav";
import { conditionDoctors } from "@/data/doctors";
import type { ConditionPage as ConditionPageData } from "@/data/conditionPages";
import { placeholderSocialProof } from "@/data/conditionPages";
import { conditionLanes, whatsappHref } from "@/data/conversion";
import { innerForItem } from "@/data/innerConditions";

import Carousel from "@/components/ui/Carousel";
import Accordion from "@/components/ui/Accordion";
import TreatmentTabs from "@/components/ui/TreatmentTabs";
import BookingModal from "@/components/ui/BookingModal";
import BookingForm from "@/components/ui/BookingForm";
import SectionCTA from "@/components/ui/SectionCTA";
import FloatingCall from "@/components/ui/FloatingCall";
import NabhTile from "@/components/ui/NabhTile";
import SymptomChecklist from "@/components/condition/SymptomChecklist";
import TreatmentSteps from "@/components/condition/TreatmentSteps";
import SurgeryComparison from "@/components/condition/SurgeryComparison";
import WhyChooseUs from "@/components/condition/WhyChooseUs";
import Awards from "@/components/home/Awards";
import ConsultOffer from "@/components/condition/ConsultOffer";
import Reviews from "@/components/home/Reviews";
import ConditionStories from "@/components/condition/ConditionStories";
import { blogsForCondition, treatmentsForCondition, treatmentHref, reviewsForCondition, doctorVideosForCondition } from "@/data/conditionLinks";
import ConditionVideos from "@/components/condition/ConditionVideos";
import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import LaneLink from "@/components/ui/LaneLink";
import MobileCTABar from "@/components/ui/MobileCTABar";
import { Photo, ImagePlaceholder } from "@/components/ui/Photo";
import HeroBanner, { HeroPoints } from "@/components/ui/HeroBanner";
import { PathIcon, WhatsAppIcon, ArrowUpRight } from "@/components/icons";

// Clinic reception photo used as the hero backdrop on every condition page and
// every /lp landing page — both render through this component, so the two
// constants below are the only place either set of pages gets its hero.
//
// Client-supplied 13 Aug, replacing the v3 patient-group banner. Same 2.4:1
// ratio, no baked-in text, and the left third is deliberately near-empty so the
// h1 sits over clear space rather than over faces.
//
// New filename rather than an overwrite: /images/* carries a week-long
// stale-while-revalidate, so overwriting would keep serving the old photo for
// days after deploy.
const heroBanner = "/images/hero-patients-v4.webp";
// Per-condition banners (client-supplied 19 Aug 2026) come through `hero.img`
// and fall back to the shared reception photo above. Each shows the painful
// joint highlighted, shot to the same 2.4:1 with the left third left clear for
// the headline — so the scrim and crop below need no per-page tuning.
// Phones get a purpose-shot portrait instead. A 2.4:1 banner in a portrait box
// is scaled to cover the height and then cropped to a sliver of its width, so
// art direction — not a bigger file — is what fixes it.
// Fallback only. Phones used to keep this shared portrait on every condition,
// because cropping a 2.4:1 banner into a portrait box leaves an unrecognisable
// close-up with the highlighted joint outside the frame, and per-condition
// mobile art would have needed portrait crops from the client. Those crops
// exist — they are on the client's own site — so each hub now passes its own
// via hero.imgMobile and this is what is left for anything without one.
const heroBannerMobile = "/images/hero-patients-mobile-v2.webp";
// Consulting-room portrait beside the booking form in the section below the
// hero. Client-supplied 18 Aug 2026, replacing the first version.
//
// New filename rather than an overwrite, same reason as the hero banner above:
// /images/* carries a week-long stale-while-revalidate, so overwriting would
// keep serving the old photo for days after deploy.
// A real consultation at Sadashivanagar. NMC clause 7.2 bans AI-generated
// promotional images, and the stock photo here was one.
const consultDoctor = "/images/clinic/consultation-portrait.webp";
// The hero backdrop machinery (art-directed <picture> + scrim) now lives in
// components/ui/HeroBanner.tsx — the location and clinic pages render the same
// hero, so it is one implementation rather than three.
const condGlow =
  "radial-gradient(800px 400px at 85% 0%, rgba(210,251,164,.14), transparent 60%), radial-gradient(700px 400px at 0% 100%, rgba(58,129,145,.26), transparent 55%)";
const docGlow = "radial-gradient(800px 400px at 15% 0%, rgba(58,129,145,.24), transparent 60%)";
const galGlow = "radial-gradient(800px 400px at 50% 0%, rgba(58,129,145,.22), transparent 60%)";
const ctaGlow = "radial-gradient(600px 300px at 50% 120%, rgba(210,251,164,.16), transparent 60%)";

// Real clinic photography, shared by every condition page's gallery.
// Newest branch photos (Sadashivnagar/Whitefield) lead the gallery.
const clinicGallery = [
  "/images/clinic-6.webp",
  "/images/clinic-7.webp",
  "/images/clinic-8.webp",
  ...[1, 2, 3, 4, 5].map((n) => `/images/clinic-${n}.png`),
];

/**
 * Ties the trailing "in <City>" together with a non-breaking space. Every
 * condition h1 ends that way, and at display size the line was breaking after
 * "in" — leaving a stranded preposition and a lone "Bangalore" beneath it.
 * Binding the pair sends both words down together instead. Applied only to the
 * rendered heading; the raw string still feeds titles and metadata.
 */
const bindCity = (s: string) => s.replace(/ in ([^\s]+)$/, " in\u00A0$1");

/** Render copy with **important words** emphasised in the lime accent. */
function withHighlights(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-semibold text-lime">{part}</span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/**
 * Highlighter-pen emphasis on one word of a dark heading. Lime as *text* is
 * unreadable on white, so on light sections the accent goes behind the word.
 */
function highlightWord(text: string, words: string[]) {
  // Chronic pain's heading says "Specialist" where the rest say "Doctor".
  const word = words.find((w) => text.includes(w));
  if (!word) return text;
  const i = text.indexOf(word);
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[6px] bg-lime px-[7px] text-azure">{word}</mark>
      {text.slice(i + word.length)}
    </>
  );
}

export default function ConditionPage({ data, landing = false }: { data: ConditionPageData; landing?: boolean }) {
  const {
    breadcrumb, shortLabel, hero, concernDefault, symptoms, anatomy, conditions,
    warnings, diagnosis, approach, diffs, cta, faqs,
  } = data;
  const lanes = conditionLanes[data.slug];
  const social = data.socialProof ?? placeholderSocialProof(shortLabel);
  const desktopBanner = hero.img ?? heroBanner;

  // Treatments, posts and reviews for THIS condition. All three already existed
  // in the repo and none was reachable from a condition page: the approach tabs
  // were display copy with href="#book", the 313 blog posts were reachable only
  // from /blog, and every page showed the same three site-wide quotes.
  const relatedTreatments = treatmentsForCondition(approach.treatments);
  const posts = blogsForCondition(data.slug);
  const condReviews = reviewsForCondition(data.slug);
  const doctorClips = doctorVideosForCondition(data.slug, data.doctorVideos);

  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
      {landing ? (
        <LandingHeader concernDefault={concernDefault} lanes={lanes} />
      ) : (
        <Header nav={mainNav} activeLabel="Conditions" lanes={lanes} topVariant="condition" />
      )}

      <main>
        {/* HERO + BOOKING */}
        {/* No `reveal-section` here on purpose. That class starts a section at
            opacity:0 and waits for JS + IntersectionObserver to add `is-visible`,
            then runs a .7s fade. On the hero — already in view on load — it buys
            nothing and delays the LCP paint until the bundle boots. */}
        <section className="relative overflow-hidden bg-azure text-white">
          {/* Patient-collage backdrop, sat under a scrim so it reads as warmth
              rather than competing with the copy.

              The wrapper caps the backdrop's height on phones. The hero stacks to
              ~1650px there, and letting a 2.4:1 banner cover all of it forces
              object-cover to scale for the HEIGHT — blowing the image up ~10x and
              cropping to roughly a tenth of its width, i.e. one giant soft face.
              Capping to the headline band keeps the crop sane; below it the
              section's own azure takes over, with a gradient hiding the seam. */}
          <HeroBanner desktop={desktopBanner} mobile={hero.imgMobile ?? heroBannerMobile} />
          <div className="relative mx-auto flex max-w-content flex-wrap items-start gap-[52px] px-6 pb-[56px] pt-8 max-[900px]:gap-7 max-[600px]:pb-12 max-[600px]:pt-8">
            {/* The booking form used to sit to the right of this column. With it
                moved to its own section below, the copy is capped rather than
                left to run the full 1200px — long measures are hard to read, and
                the backdrop's right side is where the photograph's subjects are,
                so leaving it clear is deliberate, not empty. */}
            <div data-stagger className="min-w-[320px] flex-1 basis-[480px] max-w-[760px]">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-[#e9f1f0]">
                <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                {hero.eyebrow}
              </div>
              <h1 className="mt-4 text-[43px] font-thin leading-[1.08] tracking-[-.2px] max-[600px]:text-[34px]">
                {bindCity(hero.h1)}
              </h1>
              {/* The Alleviate way — multi-branch reassurance (data-driven, 5 Bangalore clinics). */}
              <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                The Alleviate way treats pain at its <span className="font-semibold text-lime">root</span> - one
                coordinated team of specialists across <span className="font-semibold text-white">{site.clinicList.length} clinics in Bangalore</span>.
              </p>
              {/* The branch list that used to sit here is gone: the top bar
                  already prints all five names two inches above, and the line
                  above already says "5 clinics in Bangalore". Repeating them
                  cost a line of height that pushed the CTA under the fold on a
                  laptop. */}
              {hero.points?.length ? (
                <HeroPoints points={hero.points} />
              ) : (
                <p className="mt-5 max-w-[600px] text-[17.5px] leading-[1.7] text-[#c9d8dc]">
                  {hero.subhead}
                </p>
              )}
              {/* With the form no longer in the hero, this is what carries the
                  visitor to it — an in-page jump to #consult rather than a trip
                  to /book, so the lead capture stays one scroll away. Still a
                  LaneLink so it reports book_click like every other Book CTA. */}
              <LaneLink
                lane="book"
                href="#consult"
                location="hero"
                page={lanes.page}
                className="press mt-5 inline-flex items-center gap-2 rounded-[10px] bg-lime px-[26px] py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover max-[600px]:mt-5 max-[600px]:w-full max-[600px]:justify-center"
              >
                Book Your Consultation
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </LaneLink>
              {/* Prominent star rating — patient trust + review-signal weighting.
                  The NABH emblem sits alongside it as the second trust signal. */}
              <div className="mt-6 flex flex-wrap items-center gap-4 max-[600px]:gap-4">
                <div className="inline-flex items-center gap-3 rounded-[14px] border border-white/[.18] bg-white/10 px-[16px] py-[11px] max-[600px]:gap-3 max-[600px]:px-4 max-[600px]:py-3">
                  <Stars size={24} value={Number(social.rating)} color={STAR_GOLD} />
                  <div className="leading-tight">
                    <div className="font-sans text-[26px] font-extrabold text-white max-[600px]:text-[22px]">{social.rating}<span className="text-[18px] font-bold text-[#c9d8dc]">/5</span></div>
                    <div className="text-[13px] text-[#e9f1f0] max-[600px]:text-[12px]">{social.reviewCount} Google reviews</div>
                  </div>
                </div>
                <NabhTile />
              </div>
            </div>
          </div>
        </section>

        {/* CONSULTATION — the lead form, moved out of the hero and paired with a
            consulting-room photograph so the first thing below the fold is a
            person rather than a bare set of fields.
            scroll-mt clears the sticky header, which would otherwise sit over
            the heading when the hero button jumps down here. The landing header
            carries the offer ticker as well, so it needs the extra ~30px. */}
        <section id="consult" className={`reveal-section ${landing ? "scroll-mt-[108px]" : "scroll-mt-[76px]"} bg-white py-[84px] max-[600px]:py-[58px]`}>
          <div className="mx-auto max-w-content px-6">
            <div className="mx-auto mb-[46px] max-w-[720px] text-center">
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                Book Your Consultation
              </div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                Speak to our{" "}
                {/* box-decoration-clone: this highlight is two words and wraps on
                    phones. Without it the padding and radius apply once across
                    the whole run, so the second line loses its left padding and
                    the pair reads as one broken box. */}
                <mark className="box-decoration-clone rounded-[6px] bg-lime px-[7px] text-azure">
                  experienced doctors
                </mark>{" "}
                about your {shortLabel.toLowerCase()} pain
              </h2>
              {/* One short line, and one that isn't already on screen: the
                  heading covers "specialist", the form covers "we'll call you
                  back". This carries the non-surgical promise and the branch
                  count. No appointment-length claim — the clinic hasn't
                  committed to one, so the page shouldn't either. */}
              <p className="mt-[14px] text-[16.5px] leading-[1.65] text-body">
                Non-surgical care at any of our {site.clinicList.length} Bangalore clinics.
              </p>
            </div>

            <div className="flex flex-wrap items-stretch gap-[52px] max-[900px]:gap-8">
              {/* Hidden once the columns stack. Side by side the photo is half
                  the point of the section; stacked it is just a tall block
                  between the heading and the form, pushing the fields down the
                  page on exactly the devices with the least room.
                  This is a CSS hide, so the <img> stays in the DOM and phones
                  still pay for the download; at 86 KB that is worth the
                  simplicity, but it is the thing to revisit if the photo grows.
                  object-top: the doctor's face sits in the upper half, so a
                  centred crop decapitates him as the column gets shorter. */}
              <div className="min-w-[300px] flex-1 basis-[440px] max-[900px]:hidden">
                <Photo
                  src={consultDoctor}
                  alt="A doctor at her desk explaining a spine model to a patient at Alleviate Sadashivanagar"
                  label="Consultation"
                  className="h-full min-h-[560px] w-full rounded-[20px]"
                  imgClassName="object-top"
                  sizes="560px"
                />
              </div>
              {/* Without the photo beside it the form would stretch the full
                  content width, so it is capped and centred below 900px. */}
              <div className="relative min-w-[300px] flex-1 basis-[440px] max-[900px]:mx-auto max-[900px]:w-full max-[900px]:max-w-[520px]">
                <BookingForm concernDefault={concernDefault} variant="framed" />
              </div>
            </div>
          </div>
        </section>

        {/* SYMPTOM CHECKLIST (self-qualification) */}
        <SymptomChecklist label={shortLabel} symptoms={symptoms} bookHref={lanes.bookHref} page={lanes.page} landing={landing} concernDefault={concernDefault} />

        {/* ANATOMY */}
        <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto flex max-w-content flex-wrap items-center gap-[52px] px-6">
            <div className="min-w-[320px] flex-1 basis-[400px]">
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                {anatomy.eyebrow}
              </div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                {anatomy.h2}
              </h2>
              {anatomy.bullets?.length ? (
                <ul className="mt-5 flex flex-col gap-[13px]">
                  {anatomy.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-[11px] text-[16px] leading-[1.6] text-body">
                      <svg className="mt-[3px] shrink-0 text-teal" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                anatomy.paragraphs.map((p, i) => (
                  <p key={i} className={`${i === 0 ? "mt-4" : "mt-[14px]"} text-[16.5px] leading-[1.75] text-body`}>
                    {p}
                  </p>
                ))
              )}
            </div>
            <div className="min-w-[300px] max-w-[560px] flex-1 basis-[560px]">
              {/* Anatomy diagrams are labelled infographics with varying aspect
                  ratios — show each at its natural ratio (no crop) so no labels
                  get cut. object-cover framing is wrong for this one image. */}
              {anatomy.img ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={anatomy.img}
                  alt={`${breadcrumb} anatomy diagram`}
                  loading="lazy"
                  className="h-auto w-full rounded-[20px] bg-white shadow-card-hover"
                />
              ) : (
                <ImagePlaceholder
                  label={`${breadcrumb} anatomy diagram`}
                  className="aspect-[900/415] w-full rounded-[20px] shadow-card-hover"
                />
              )}
            </div>
          </div>
        </section>

        <SectionCTA
          text={`Not sure what's causing your ${shortLabel.toLowerCase()} pain? A specialist can tell you in one visit.`}
          bookHref={lanes.bookHref} page={lanes.page} landing={landing} concernDefault={concernDefault}
        />

        {/* CONDITIONS CAROUSEL */}
        <section id="conditions" className="reveal-section relative overflow-hidden bg-azure py-[88px] text-white max-[600px]:py-[58px]">
          <div className="absolute inset-0" style={{ background: condGlow }} />
          <div className="relative mx-auto max-w-wide px-6">
            <div className="mx-auto mb-[50px] max-w-[820px] text-center">
              <h2 className="text-[38px] font-light leading-[1.15] tracking-[-.2px] max-[600px]:text-[29px]">
                <span className="text-lime">{conditions.limeLead}</span>
                {conditions.restHeading}
              </h2>
              <p className="mt-4 text-[16.5px] leading-[1.65] text-[#c9d8dc]">{conditions.intro}</p>
            </div>
            <Carousel step={384} visible={3} gap={24} variant="dark" arrowSize={50} arrowInset={14} arrowTop="50%" ariaLabel={`${breadcrumb} conditions`}>
              {conditions.items.map((c) => {
                // Cards link to the condition's own page where one has been
                // migrated; the rest still drop into the booking form.
                const inner = landing ? undefined : innerForItem(data.slug, c);
                const CardTag = inner ? Link : "a";
                return (
                  <CardTag
                    key={c.name}
                    href={inner ? `/${inner.parent}/${inner.slug}/` : "#book"}
                    className="flex w-[360px] flex-[0_0_360px] flex-col overflow-hidden rounded-[18px] bg-white shadow-float"
                  >
                    <Photo src={c.img} alt={c.name} label={`${c.name} image`} className="w-[360px] flex-[0_0_290px]" style={{ height: 290 }} sizes="360px" />
                    <div className="flex-1 border-b-4 border-lime px-6 pb-[18px] pt-[22px]">
                      <h3 className="text-[20px] font-extrabold text-azure">{c.name}</h3>
                      <p className="mt-2 text-[14px] leading-[1.6] text-body">{c.desc}</p>
                      {inner && (
                        <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-bold text-teal">
                          Read more
                          <ArrowUpRight size={15} />
                        </span>
                      )}
                    </div>
                  </CardTag>
                );
              })}
            </Carousel>
          </div>
        </section>

        {/* HOW NON-SURGICAL TREATMENT WORKS (3 steps) */}
        <TreatmentSteps steps={data.treatmentSteps} />

        {/* WHY NON-SURGICAL — COMPARISON VS SURGERY */}
        <SurgeryComparison />

        {/* WHEN TO SEE A DOCTOR */}
        <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-content px-6">
            <div className="mx-auto mb-[46px] max-w-[640px] text-center">
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">Warning Signs</div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">{highlightWord(warnings.h2, ["Doctor", "Specialist"])}</h2>
            </div>
            <div data-stagger className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
              {warnings.items.map((w, i) => (
                <div
                  key={i}
                  className={`rounded-[16px] border border-l-4 px-6 py-7 ${
                    w.urgent
                      ? "border-alert/25 border-l-alert bg-alert-tint"
                      : "border-card-border border-l-lime bg-cream"
                  }`}
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-[12px] ${
                      w.urgent ? "bg-alert text-white" : "bg-lime/60 text-azure"
                    }`}
                  >
                    <PathIcon path={w.icon} size={24} strokeWidth={1.9} />
                  </div>
                  {w.urgent && (
                    <div className="mb-1 font-sans text-[11.5px] font-bold uppercase tracking-[1.6px] text-alert">
                      Seek emergency care
                    </div>
                  )}
                  <p className="text-[15.5px] font-semibold leading-[1.55] text-[#37474f]">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LISTEN FROM OUR DOCTOR — educational clips, ahead of the diagnosis process */}
        {doctorClips.length ? (
          <ConditionVideos
            label={shortLabel}
            videos={doctorClips}
            eyebrow="From Our Specialists"
            ariaLabel="Videos from our specialists"
            title={
              <>
                <span className="text-teal">Listen</span>{" "}
                <span className="text-azure">From Our Doctors</span>
              </>
            }
          />
        ) : null}

        {/* DIAGNOSIS */}
        <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-[1000px] px-6">
            <div className="mx-auto mb-[46px] max-w-[640px] text-center">
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">Our Process</div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">{diagnosis.h2}</h2>
            </div>
            <div className="flex flex-col">
              {diagnosis.steps.map((s) => (
                <div key={s.num} className="flex items-start gap-6 border-b border-[#ebe8de] py-[22px]">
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

        {/* APPROACH / TABS */}
        <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-content px-6">
            <div className="mx-auto mb-[44px] max-w-[680px] text-center">
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">Treatment Options</div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">{approach.h2}</h2>
            </div>
            <TreatmentTabs treatments={approach.treatments} />

            {/* The tabs above are display copy — TreatmentTabs hardcodes
                href="#book", so the treatments a patient just read about were a
                dead end. These are the same procedures as real pages. */}
            {relatedTreatments.length ? (
              <div className="mt-11 grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                {relatedTreatments.map((t) => (
                  <Link
                    key={t.slug}
                    href={treatmentHref(t)}
                    className="group flex flex-col rounded-[16px] border border-card-border bg-white p-6 transition-colors hover:border-teal"
                  >
                    <h3 className="text-[16.5px] font-bold leading-[1.35] text-azure group-hover:text-teal">{t.name}</h3>
                    <p className="mt-2 flex-1 text-[14px] leading-[1.55] text-muted">{t.blurb}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-teal">
                      Learn more
                      <ArrowUpRight size={15} />
                    </span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        {/* Blog posts about this condition — 313 posts existed and none was
            reachable from the page about the thing they discuss.
            Off on the campaign landing pages: every card is a route off a page
            whose whole job is to hold the visit and convert it. */}
        {!landing && posts.length ? (
          <section className="reveal-section border-t border-card-border bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <div className="mx-auto mb-[44px] max-w-[680px] text-center">
                <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">From Our Blog</div>
                <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                  More on {breadcrumb.toLowerCase()}
                </h2>
              </div>
              <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                {posts.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/blog/${b.slug}/`}
                    className="group flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-cream transition-colors hover:border-teal"
                  >
                    <Photo src={b.heroImg} alt={b.title} label={b.category} className="h-[180px] w-full" sizes="(max-width:900px) 100vw, 380px" />
                    <div className="flex flex-1 flex-col p-6">
                      <div className="text-[12px] font-bold uppercase tracking-[1.4px] text-teal">{b.date} &middot; {b.readMins} min read</div>
                      <h3 className="mt-2 flex-1 text-[16.5px] font-bold leading-[1.4] text-azure group-hover:text-teal">{b.title}</h3>
                      <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-teal">
                        Read more
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <SectionCTA
          text="Every plan is built around you - book a consultation to get yours."
          bookHref={lanes.bookHref} page={lanes.page} landing={landing} concernDefault={concernDefault}
        />

        {/* WHY CHOOSE US — the holistic, multidisciplinary Alleviate system */}
        <WhyChooseUs />

        {/* DIFFERENTIATORS */}
        <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-content px-6">
            <div className="mx-auto mb-[46px] max-w-[680px] text-center">
              <h2 className="text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                How We&apos;re Different from Other Clinics
              </h2>
              <p className="mt-[14px] text-[16.5px] text-body">{diffs.intro}</p>
            </div>
            <div data-stagger className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
              {diffs.items.map((d) => (
                <div key={d.title} className="rounded-[18px] border border-card-border p-7 text-center shadow-card-sm">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[14px] bg-lime/60 text-azure">
                    <PathIcon path={d.icon} size={24} strokeWidth={1.9} />
                  </div>
                  <h3 className="text-[17.5px] font-bold text-azure">{d.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-body">{d.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OUR DOCTORS */}
        <section id="team" className="reveal-section relative overflow-hidden bg-azure py-[88px] text-white max-[600px]:py-[58px]">
          <div className="absolute inset-0" style={{ background: docGlow }} />
          <div className="relative mx-auto max-w-wide px-6">
            <div className="mb-[50px] text-center">
              <h2 className="text-[40px] font-light tracking-[-.2px] max-[600px]:text-[29px]">
                <span className="text-white">Our </span>
                <span className="text-lime">Doctors</span>
              </h2>
            </div>
            <Carousel step={384} visible={3} gap={24} variant="dark" arrowSize={50} arrowInset={14} arrowTop="44%" ariaLabel="Our doctors">
              {conditionDoctors.map((d) => (
                <div key={d.name} className="w-[360px] flex-[0_0_360px]">
                  <Photo src={d.img} alt={d.name} label={d.name} className="h-[380px] w-[360px] rounded-[16px] bg-white" sizes="360px" />
                  <h3 className="mt-4 text-[20px] font-bold text-white">{d.name}</h3>
                  <p className="mt-[5px] text-[14px] leading-[1.5] text-[#9fb6bd]">{d.quals}</p>
                </div>
              ))}
            </Carousel>
          </div>
        </section>

        {/* AWARDS & RECOGNITION — real ceremony photos, no outbound link */}
        <Awards />

        {/* SUCCESS STORIES — general patient reviews (shown site-wide) */}
        {/* Real reviews from patients treated for this condition, pulled from its
            sub-condition pages. ConditionStories has existed since the rebuild
            and was imported nowhere, so socialProof.testimonials rendered on no
            page at all. Falls back to the site-wide strip where a hub has no
            sub-pages carrying reviews. */}
        {condReviews.length ? (
          <ConditionStories label={shortLabel} social={{ ...social, testimonials: condReviews.map((r) => ({ name: r.name, quote: r.quote, source: "google" as const })) }} />
        ) : (
          <Reviews />
        )}

        {/* VIDEO TESTIMONIALS — real YouTube clips, grouped with written reviews near the end */}
        {data.videoTestimonials?.length ? (
          <ConditionVideos label={shortLabel} videos={data.videoTestimonials} />
        ) : null}

        {/* CONSULTATION OFFER / PRICING ANCHOR (risk reducer) */}
        <ConsultOffer bookHref={lanes.bookHref} page={lanes.page} landing={landing} concernDefault={concernDefault} offer={data.consultOffer} />

        {/* CLINICS GALLERY */}
        <section className="reveal-section relative overflow-hidden bg-azure py-[88px] text-white max-[600px]:py-[58px]">
          <div className="absolute inset-0" style={{ background: galGlow }} />
          <div className="relative mx-auto max-w-wide px-6">
            <div className="mb-[50px] text-center">
              <h2 className="text-[40px] font-light tracking-[-.2px] max-[600px]:text-[29px]">
                <span className="text-white">Our </span>
                <span className="text-lime">Clinics Gallery</span>
              </h2>
            </div>
            <Carousel step={404} visible={3} gap={24} variant="dark" arrowSize={50} arrowInset={14} arrowTop="50%" ariaLabel="Clinic gallery">
              {clinicGallery.map((src, i) => (
                <Photo key={src} src={src} alt={`Alleviate Pain Clinic interior ${i + 1}`} className="w-[380px] flex-[0_0_380px] rounded-[16px]" style={{ height: 270 }} sizes="380px" />
              ))}
            </Carousel>
          </div>
        </section>

        {/* FAQ */}
        <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-[860px] px-6">
            <div className="mb-10 text-center">
              <h2 className="text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                Frequently Asked Questions
              </h2>
            </div>
            <Accordion items={faqs} />
            {/* FAQPage structured data for rich results / AI Overviews. */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: faqs.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                  })),
                }),
              }}
            />
          </div>
        </section>

        {/* CTA */}
        <section className="reveal-section relative overflow-hidden bg-azure py-[70px] text-center text-white max-[600px]:py-[58px]">
          <div className="absolute inset-0" style={{ background: ctaGlow }} />
          <div className="relative mx-auto max-w-[800px] px-6">
            <h2 className="text-[38px] font-light tracking-[-.2px] max-[600px]:text-[29px]">{cta.h2}</h2>
            <p className="mt-[14px] text-[18px] text-[#c9d8dc]">{cta.subhead}</p>
            {/* Final CTA block carries all three lanes (Playbook §2.2). */}
            <div className="mt-7 flex flex-wrap justify-center gap-[14px]">
              {landing ? (
                <BookingModal concernDefault={concernDefault} className="press cursor-pointer rounded-[11px] border-0 bg-lime px-[30px] py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover">
                  Book Your Consultation
                </BookingModal>
              ) : (
                <LaneLink lane="book" href={lanes.bookHref} location="final_cta" page={lanes.page} className="press rounded-[11px] bg-lime px-[30px] py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover">
                  Book Your Consultation
                </LaneLink>
              )}
              <LaneLink lane="call" href={site.phoneHref} location="final_cta" page={lanes.page} className="press rounded-[11px] border-[1.5px] border-white/35 px-[30px] py-[15px] font-sans text-[16px] font-bold text-white hover:bg-white/[.08]">
                Call {site.phone}
              </LaneLink>
              <LaneLink lane="whatsapp" href={whatsappHref(lanes.waMessage)} location="final_cta" page={lanes.page} target="_blank" rel="noopener noreferrer" className="press inline-flex items-center gap-[9px] rounded-[11px] border-[1.5px] border-white/35 px-[30px] py-[15px] font-sans text-[16px] font-bold text-white hover:bg-white/[.08]">
                <WhatsAppIcon size={18} />
                Chat on WhatsApp
              </LaneLink>
            </div>
          </div>
        </section>
      </main>

      {landing ? (
        <LandingFooter />
      ) : (
        <Footer activeCondition={breadcrumb === "Back & Spine Pain" ? "Back & Spine" : breadcrumb} />
      )}
      </div>
      <MobileCTABar lanes={lanes} landing={landing} concernDefault={concernDefault} />
      <FloatingCall page={lanes.page} />
    </>
  );
}
