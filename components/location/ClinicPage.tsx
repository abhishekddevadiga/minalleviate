import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import FloatingCall from "@/components/ui/FloatingCall";
import BookingForm from "@/components/ui/BookingForm";
import LaneLink from "@/components/ui/LaneLink";
import Stars from "@/components/ui/Stars";
import NabhTile from "@/components/ui/NabhTile";
import SectionCTA from "@/components/ui/SectionCTA";
import SectionHeading from "@/components/ui/SectionHeading";
import TreatmentTabs from "@/components/ui/TreatmentTabs";
import SymptomChecklist from "@/components/condition/SymptomChecklist";
import Reviews from "@/components/home/Reviews";
import Team from "@/components/home/Team";
import { ArticleFaqs, faqJsonLd } from "@/components/ui/MigratedArticle";
import { mainNav } from "@/data/nav";
import { locationLanes, branchRating, whatsappHref } from "@/data/conversion";
import GoogleRating from "@/components/ui/GoogleRating";
import BranchGallery from "@/components/location/BranchGallery";
import ConditionVideos from "@/components/condition/ConditionVideos";
import BranchVideoRail from "@/components/location/BranchVideoRail";
import { DAYS, locationBySlug, mapsHref, reviewHref } from "@/data/locations";
import { conditionPages } from "@/data/conditionPages";
import { innerForItem } from "@/data/innerConditions";
import { clinicPath, clinicsForArea, clinicsForCondition, type Clinic } from "@/data/clinics";
import {
  conditionLabel,
  conditionConcern,
  clinicWhyChoose,
  clinicFaqs,
  clinicHeroImg,
  clinicHeroPoints,
  journeySteps,
} from "@/data/locationContent";
import HeroBanner, { HeroPoints } from "@/components/ui/HeroBanner";
import { branchImages, branchConsult, photoAlt, STOCK_HERO_MOBILE } from "@/data/branchImages";
import { Photo } from "@/components/ui/Photo";
import { PathIcon, PinIcon, PhoneIcon, WhatsAppIcon, ArrowUpRight } from "@/components/icons";

const SITE = "https://alleviatepainclinic.com";

// These pages lead with the branch's own photography rather than the condition
// banner: they are the site's local-intent pages, and someone searching "knee
// pain clinic in Whitefield" is choosing a place to walk into, so showing that
// reception does more than another anatomy render. `clinicHeroImg(condition)`
// is still the fallback for any branch without a shoot of its own.

// The rebuilt condition hub each clinic page belongs to. Two hubs were renamed,
// and the clinic slugs still use the live spelling.
const HUB = { "back-pain": "back-and-spine-pain", "knee-pain": "knee-pain", "neck-pain": "neck-pain", "shoulder-pain": "shoulder-pain" } as const;

/**
 * One branch × one condition — e.g. "Knee Pain Clinic in Whitefield". These are
 * the site's strongest local-intent pages, so they lead with the branch's real
 * address, phone and hours, then answer the condition question.
 *
 * What the page says about the *condition* comes from data/conditionPages.ts,
 * which is already written and already deep-links to the sub-condition pages —
 * symptoms, sub-conditions, treatments and diagnosis steps are all reused here
 * rather than re-authored. Only the copy binding a condition to a branch lives
 * in data/locationContent.ts. The scraped WordPress prose the page used to
 * render is no longer shown; `clinic.sections` stays in the data as the
 * migration record.
 */
export default function ClinicPage({ clinic }: { clinic: Clinic }) {
  const { slug, condition, area, name, metaDesc } = clinic;
  const branch = locationBySlug(area);
  const hubSlug = HUB[condition as keyof typeof HUB];
  const hub = conditionPages[hubSlug];
  const lanes = locationLanes(branch?.name ?? area);
  const siblings = clinicsForCondition(condition, slug);
  const alsoHere = clinicsForArea(area).filter((c) => c.slug !== slug);

  const Label = conditionLabel(condition);
  const label = Label.toLowerCase();
  const concern = conditionConcern(condition);
  const branchName = branch?.name ?? area;
  const faqs = branch ? clinicFaqs(condition, branch) : [];
  const call = branch ? { phone: branch.phone, phoneHref: branch.phoneHref } : {};
  // Falls back to the site-wide badge (with site-wide wording) when this
  // branch has no verified rating of its own — see data/locations.ts.
  const rating = branchRating({ name: branchName, rating: branch?.rating });
  const branchPhotos = branchImages(area);
  const heroDesktop = branchPhotos?.hero ?? clinicHeroImg(condition);
  const heroMobile = branchPhotos?.heroMobile ?? STOCK_HERO_MOBILE;
  const consultPhoto = branchConsult(area);

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalClinic",
      name: `Alleviate Pain Clinic - ${branchName}`,
      description: metaDesc,
      url: `${SITE}${clinicPath(clinic)}`,
      ...(branch
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: branch.street,
              addressLocality: "Bengaluru",
              addressRegion: "Karnataka",
              postalCode: branch.postalCode,
              addressCountry: "IN",
            },
            telephone: branch.phone,
          }
        : {}),
      // Only this branch's own verified rating — never the site-wide average
      // dressed up as a per-location score. See data/locations.ts.
      ...(branch?.rating && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: String(branch.rating.score),
          reviewCount: String(branch.rating.count),
        },
      }),
      availableService: { "@type": "MedicalTherapy", name: `${Label} treatment` },
      medicalSpecialty: "PainMedicine",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: branchName, item: `${SITE}/${area}/` },
        { "@type": "ListItem", position: 3, name, item: `${SITE}${clinicPath(clinic)}` },
      ],
    },
    ...(faqs.length ? [faqJsonLd(faqs)] : []),
  ];

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="Clinics" lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. The
              BreadcrumbList JSON-LD above is kept — it drives the breadcrumb
              trail in search results, which is independent of the on-page one. */}
          {/* HERO — the condition question, answered at a specific address */}
          <section className="relative overflow-hidden bg-azure text-white">
            <HeroBanner desktop={heroDesktop} mobile={heroMobile} />
            <div className="relative mx-auto flex max-w-content flex-wrap items-start gap-[52px] px-6 pb-[64px] pt-9 max-[900px]:gap-7 max-[600px]:pb-12 max-[600px]:pt-8">
              <div data-stagger className="min-w-[320px] max-w-[760px] flex-1 basis-[480px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-[#e9f1f0]">
                  <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                  ALLEVIATE {branchName.toUpperCase()}
                </div>
                <h1 className="mt-5 text-[46px] font-thin leading-[1.1] tracking-[-.2px] max-[600px]:text-[34px]">
                  {name}
                </h1>
                <p className="mt-3 text-[19px] font-semibold leading-[1.4] text-lime max-[600px]:text-[17px]">
                  Non-surgical {label} treatment, close to home
                </p>
                <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                  Our {branchName} specialists assess what is actually causing your {label} - then
                  build the treatment plan around it, not the other way round.
                </p>

                {branch && <HeroPoints points={clinicHeroPoints(condition, branch)} />}

                <LaneLink
                  lane="book"
                  href="#consult"
                  location="clinic_hero"
                  page={lanes.page}
                  className="press mt-6 inline-flex items-center gap-2 rounded-[10px] bg-lime px-[26px] py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover max-[600px]:w-full max-[600px]:justify-center"
                >
                  Book Your Consultation
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 5v14M5 12l7 7 7-7" />
                  </svg>
                </LaneLink>

                {/* The details a local searcher came for. */}
                {branch && (
                  <div className="mt-6 flex flex-col gap-2 text-[15px] text-[#c9d8dc]">
                    <p className="flex items-start gap-2">
                      <PinIcon size={16} />
                      <span>{branch.address}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <PhoneIcon size={16} />
                      <LaneLink
                        lane="call"
                        href={branch.phoneHref}
                        location="clinic_hero"
                        page={lanes.page}
                        className="font-semibold text-white hover:text-lime"
                      >
                        {branch.phone}
                      </LaneLink>
                      <span className="text-[#8fa9b0]">·</span>
                      <span>{DAYS}, {branch.hours}</span>
                    </p>
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-[14px] rounded-[14px] border border-white/[.18] bg-white/10 px-5 py-[14px] max-[600px]:gap-3 max-[600px]:px-4 max-[600px]:py-3">
                    <Stars size={26} />
                    <div className="leading-tight">
                      <div className="font-sans text-[26px] font-extrabold text-white max-[600px]:text-[22px]">{rating.scoreValue}<span className="text-[18px] font-bold text-[#c9d8dc]">/5</span></div>
                      <div className="text-[13px] text-[#e9f1f0] max-[600px]:text-[12px]">{rating.count} Google reviews</div>
                    </div>
                  </div>
                  <NabhTile />
                </div>
              </div>
            </div>
          </section>

          {/* Lead capture — one scroll from the hero, same split as the
              condition pages. */}
          <section id="consult" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto flex max-w-content flex-wrap items-stretch gap-[52px] px-6 max-[900px]:gap-8">
              <div className="min-w-[320px] flex-1 basis-[440px] max-[900px]:hidden">
                <Photo
                  src={consultPhoto}
                  alt={photoAlt(area, consultPhoto, `${Label} consultation at Alleviate ${branchName}`)}
                  className="h-full min-h-[420px] w-full rounded-[20px]"
                  sizes="(max-width: 900px) 100vw, 45vw"
                />
              </div>
              <div className="min-w-[320px] flex-1 basis-[440px]">
                <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                  Book your consultation
                </div>
                <h2 className="mt-3 text-[32px] font-extrabold tracking-[-.6px] text-azure max-[600px]:text-[25px]">
                  Speak to a {label} specialist in {branchName}
                </h2>
                <p className="mt-3 text-[16px] leading-[1.6] text-body">
                  Share a few details and our team will call you back to arrange a time at the{" "}
                  {branchName} clinic.
                </p>
                <div className="mt-6">
                  <BookingForm concernDefault={concern} branchDefault={branchName} variant="framed" />
                </div>
              </div>
            </div>
          </section>

          {/* Where this page sits: the branch above it, its siblings beside it. */}
          <section className="border-b border-card-border bg-white">
            <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
              <span className="text-[14.5px] font-semibold text-azure">Also at this clinic:</span>
              <ul className="flex flex-wrap gap-2">
                {alsoHere.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={clinicPath(c)}
                      className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13.5px] font-semibold text-azure transition-colors hover:border-teal hover:text-teal"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
                {branch && (
                  <li>
                    <Link
                      href={`/${branch.slug}/`}
                      className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13.5px] font-semibold text-azure transition-colors hover:border-teal hover:text-teal"
                    >
                      All treatments at {branch.name}
                    </Link>
                  </li>
                )}
              </ul>
            </div>
          </section>

          {/* Intro + the branch's NAP card */}
          <section className="mx-auto grid max-w-content grid-cols-[1.5fr_1fr] gap-10 px-6 py-14 max-[900px]:grid-cols-1 max-[600px]:py-10">
            <div>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                In {branchName}
              </div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[27px]">
                Non-Surgical {Label} Treatment in {branchName}
              </h2>
              <p className="mt-5 text-[17px] leading-[1.7] text-body">{metaDesc}</p>
              <p className="mt-4 text-[17px] leading-[1.7] text-body">
                {Label} has many possible causes, and the right treatment depends on which one
                applies to you. That is why every plan at Alleviate {branchName} starts with an
                assessment rather than a procedure.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="clinic_body"
                  page={lanes.page}
                  className="press inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book at {branchName}
                </LaneLink>
                {hub && (
                  <Link
                    href={`/${hubSlug}/`}
                    className="press inline-flex items-center gap-1 rounded-[10px] border border-card-border bg-white px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:border-teal"
                  >
                    About {hub.breadcrumb.toLowerCase()}
                    <ArrowUpRight size={15} />
                  </Link>
                )}
              </div>
            </div>

            {branch && (
              <aside className="flex h-fit flex-col gap-5">
                <div className="rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm">
                  <div className="mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint text-azure">
                    <PinIcon size={22} />
                  </div>
                  <h2 className="text-[17px] font-bold text-azure">Alleviate {branch.name}</h2>
                  <address className="mt-2 not-italic text-[14.5px] leading-[1.6] text-muted">
                    {branch.address}
                  </address>
                  <p className="mt-3 text-[14px] text-muted">{DAYS}, {branch.hours}</p>
                  <LaneLink
                    lane="call"
                    href={branch.phoneHref}
                    location="clinic_visit_card"
                    page={lanes.page}
                    className="mt-3 block text-[15px] font-bold text-teal"
                  >
                    {branch.phone}
                  </LaneLink>
                  <GoogleRating rating={rating} href={reviewHref(branch)} variant="inline" />
                  <a
                    href={mapsHref(branch)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-[14.5px] font-bold text-teal"
                  >
                    Get Directions →
                  </a>
                  <Link
                    href={`/${branch.slug}/`}
                    className="mt-4 block text-[14px] font-bold text-teal hover:underline"
                  >
                    All treatments at {branch.name} →
                  </Link>
                </div>

                {/* Same gutter-filler as the branch page, but this page is about
                    one condition, so it shows that condition's patients. */}
                {hub?.videoTestimonials?.length ? (
                  <BranchVideoRail
                    videos={hub.videoTestimonials}
                    heading={`${Label} stories`}
                  />
                ) : null}
              </aside>
            )}
          </section>

          {/* Symptoms — the hub's own list, already written per condition. */}
          {hub && (
            <SymptomChecklist
              label={hub.shortLabel}
              symptoms={hub.symptoms}
              bookHref={lanes.bookHref}
              page={lanes.page}
              concernDefault={concern}
            />
          )}

          {/* Sub-conditions, deep-linked where a page exists for them. */}
          {hub && hub.conditions.items.length ? (
            <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-content px-6">
                <SectionHeading
                  eyebrow={`What we treat at ${branchName}`}
                  title={`${Label} Conditions We Treat`}
                  intro={hub.conditions.intro}
                  maxWidth={720}
                  className="mb-[46px]"
                />
                <div
                  data-stagger
                  className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
                >
                  {hub.conditions.items.map((item) => {
                    const inner = innerForItem(hubSlug, item);
                    const body = (
                      <>
                        {item.img && (
                          <Photo
                            src={item.img}
                            alt={item.name}
                            className="h-[170px] w-full"
                            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                          />
                        )}
                        <div className="flex flex-1 flex-col p-6">
                          <h3 className="text-[17.5px] font-bold leading-[1.35] text-azure">{item.name}</h3>
                          <p className="mt-2 flex-1 text-[14.5px] leading-[1.6] text-body">{item.desc}</p>
                          {inner && (
                            <span className="mt-5 inline-flex items-center gap-[6px] text-[14px] font-bold text-teal">
                              Learn more
                              <ArrowUpRight size={15} />
                            </span>
                          )}
                        </div>
                      </>
                    );
                    return inner ? (
                      <Link
                        key={item.name}
                        href={`/${hubSlug}/${inner.slug}/`}
                        className="hover-lift flex flex-col overflow-hidden rounded-[20px] border border-card-border bg-white shadow-card transition-colors hover:border-teal"
                      >
                        {body}
                      </Link>
                    ) : (
                      <div
                        key={item.name}
                        className="flex flex-col overflow-hidden rounded-[20px] border border-card-border bg-white shadow-card"
                      >
                        {body}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}

          <SectionCTA
            text={`Not sure what's causing your ${label}? Book an assessment at Alleviate ${branchName}.`}
            bookHref={lanes.bookHref}
            page={lanes.page}
            concernDefault={concern}
            {...call}
          />

          {/* How this condition is treated — the hub's own treatment tabs. */}
          {hub && hub.approach.treatments.length ? (
            <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-content px-6">
                <SectionHeading
                  eyebrow="Once your diagnosis is confirmed"
                  title={`How We Treat ${Label} in ${branchName}`}
                  intro="Your specialist may recommend one or more of these, depending on what the assessment finds."
                  maxWidth={720}
                  className="mb-[46px]"
                />
                <TreatmentTabs treatments={hub.approach.treatments} />
              </div>
            </section>
          ) : null}

          {/* Why this branch, for this condition. */}
          {branch && (
            <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-content px-6">
                <SectionHeading
                  eyebrow={`Why ${branchName} chooses Alleviate`}
                  title={`Why Choose Alleviate for ${Label} in ${branchName}?`}
                  maxWidth={740}
                  className="mb-[46px]"
                />
                <div
                  data-stagger
                  className="grid grid-cols-3 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
                >
                  {clinicWhyChoose(condition, branch).map((r) => (
                    <div
                      key={r.title}
                      className="rounded-[18px] border border-card-border p-7 text-center shadow-card-sm"
                    >
                      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[14px] bg-lime/60 text-azure">
                        <PathIcon path={r.icon} size={24} strokeWidth={1.9} />
                      </div>
                      <h3 className="text-[17.5px] font-bold text-azure">{r.title}</h3>
                      <p className="mt-2 text-[14.5px] leading-[1.6] text-body">{r.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* What happens, step by step — the hub's own diagnosis path where it
              has one, otherwise the shared five-step journey. */}
          <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-[1000px] px-6">
              <div className="mx-auto mb-[46px] max-w-[660px] text-center">
                <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                  How it works
                </div>
                <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
                  {hub?.diagnosis.h2 ?? "From Diagnosis to Recovery"}
                </h2>
              </div>
              <div className="flex flex-col">
                {(hub?.diagnosis.steps ?? journeySteps).map((s) => (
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

          {/* This branch's own photography. These pages used to carry branch
              photos in the hero and nowhere else, so the rest of the page read
              as generic condition artwork — the same gallery the branch page
              shows belongs here too. Named heading: unlike /whitefield, this
              page has not yet shown the reader what the branch looks like. */}
          <BranchGallery slug={area} name={branchName} heading={`Inside our ${branchName} clinic`} />

          <Team />

          {/* The condition's own video library, reused verbatim from the hub in
              data/conditionPages.ts — a knee clinic page shows the knee clips.
              `hub.shortLabel` is "Knee"/"Back"/"Neck"/"Shoulder", which is what
              the default heading ("Watch Their Knee Recovery") reads best with;
              ClinicPage's own `Label` is the longer "Knee Pain".
              Both render only when that hub actually has clips. */}
          {hub?.doctorVideos?.length ? (
            <ConditionVideos
              label={hub.shortLabel}
              videos={hub.doctorVideos}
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

          <Reviews />

          {hub?.videoTestimonials?.length ? (
            <ConditionVideos label={hub.shortLabel} videos={hub.videoTestimonials} />
          ) : null}

          {/* Same condition, other branches. */}
          {siblings.length ? (
            <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
              <div className="mx-auto max-w-content px-6">
                <SectionHeading
                  eyebrow="Always nearby"
                  title={`${Label} Treatment at Our Other Clinics`}
                  intro="The same team and the same treatments are available across all five Alleviate clinics in Bengaluru."
                  maxWidth={700}
                  className="mb-[46px]"
                />
                <div
                  data-stagger
                  className="grid grid-cols-4 gap-[18px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
                >
                  {siblings.map((c) => (
                    <Link
                      key={c.slug}
                      href={clinicPath(c)}
                      className="hover-lift flex h-full flex-col rounded-[16px] border border-card-border bg-cream px-[22px] py-[26px] shadow-card-sm transition-colors hover:border-teal"
                    >
                      <div className="mb-[14px] flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint text-azure">
                        <PinIcon size={22} />
                      </div>
                      <h3 className="text-[16px] font-bold leading-[1.35] text-azure">{c.name}</h3>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                        View clinic
                        <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          <ArticleFaqs faqs={faqs} heading={`${Label} in ${branchName} - frequently asked questions`} />

          {/* Final CTA */}
          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div className="max-w-[620px]">
                <h2 className="text-[30px] font-light leading-[1.2] text-white max-[600px]:text-[24px]">
                  {Label} treatment in <span className="text-lime">{branchName}</span>
                </h2>
                <p className="mt-3 text-[16px] leading-[1.65] text-[#c9d8dc]">
                  Start with an assessment - understand what is causing your {label} and which
                  treatment options may be appropriate for you.
                </p>
                <div className="mt-3 flex items-center gap-2 text-[14px] text-mint">
                  <Stars size={15} color="#d2fba4" />
                  <span>{rating.score} · {rating.count} Google reviews{rating.isOwn ? ` at ${branchName}` : " across Bangalore"}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="clinic_footer"
                  page={lanes.page}
                  className="press inline-flex rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book a Consultation
                </LaneLink>
                {branch && (
                  <LaneLink
                    lane="call"
                    href={branch.phoneHref}
                    location="clinic_footer"
                    page={lanes.page}
                    className="press inline-flex items-center gap-[8px] rounded-[10px] border-[1.5px] border-white/35 px-6 py-[14px] font-sans text-[15px] font-bold text-white hover:bg-white/10"
                  >
                    <PhoneIcon size={17} />
                    {branch.phone}
                  </LaneLink>
                )}
                <LaneLink
                  lane="whatsapp"
                  href={whatsappHref(lanes.waMessage)}
                  location="clinic_footer"
                  page={lanes.page}
                  className="press inline-flex items-center gap-[8px] rounded-[10px] border-[1.5px] border-white/35 px-6 py-[14px] font-sans text-[15px] font-bold text-white hover:bg-white/10"
                >
                  <WhatsAppIcon size={17} />
                  WhatsApp
                </LaneLink>
              </div>
            </div>
          </section>
        </main>

        <Footer location={branch} />
      </div>
      <MobileCTABar lanes={lanes} {...call} />
      <FloatingCall page={lanes.page} {...call} />
    </>
  );
}
