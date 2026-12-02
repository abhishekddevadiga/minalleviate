import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import NabhTile from "@/components/ui/NabhTile";
import FloatingCall from "@/components/ui/FloatingCall";
import BookingForm from "@/components/ui/BookingForm";
import LaneLink from "@/components/ui/LaneLink";
import Stars from "@/components/ui/Stars";
import SectionCTA from "@/components/ui/SectionCTA";
import Reviews from "@/components/home/Reviews";
import ConditionVideos from "@/components/condition/ConditionVideos";
import { generalDoctorVideos, generalPatientVideos } from "@/data/generalVideos";
import BranchVideoRail from "@/components/location/BranchVideoRail";
import Team from "@/components/home/Team";
import { ArticleFaqs, faqJsonLd } from "@/components/ui/MigratedArticle";
import { mainNav } from "@/data/nav";
import { locationLanes, branchRating, whatsappHref } from "@/data/conversion";
import GoogleRating from "@/components/ui/GoogleRating";
import { DAYS, mapsHref, reviewHref, type Location } from "@/data/locations";
import { clinicsForArea, clinicPath } from "@/data/clinics";
import { modalities, locationFaqs, locationHeroPoints } from "@/data/locationContent";
import { branchHero, branchConsult, photoAlt } from "@/data/branchImages";
import BranchClinics from "@/components/location/BranchClinics";
import BranchTreatments from "@/components/location/BranchTreatments";
import BranchJourney from "@/components/location/BranchJourney";
import BranchVisit from "@/components/location/BranchVisit";
import HeroBanner, { HeroPoints } from "@/components/ui/HeroBanner";
import { Photo } from "@/components/ui/Photo";
import Carousel from "@/components/ui/Carousel";
import { PinIcon, PhoneIcon, WhatsAppIcon, CheckIcon } from "@/components/icons";

const SITE = "https://alleviatepainclinic.com";

// Each branch leads with a photo of itself. data/branchImages.ts falls back to
// the shared patient photography for any branch without a shoot of its own, so
// this stays safe for branches whose photos have not been supplied yet.

/**
 * A branch hub — the page behind each clinic's Google Business Profile link, so
 * it opens with the things a local searcher came for (address, hours, phone,
 * directions, a booking form) before it explains anything.
 *
 * One template for all five branches: the prose lives in data/locationContent.ts
 * and is templated on the branch name, while what genuinely differs per branch -
 * the NAP, the four nested clinic pages, the cross-links - comes from data. The
 * only localities named anywhere on this page are our own five clinics.
 */
export default function LocationPage({ location }: { location: Location }) {
  const lanes = locationLanes(location.name);
  const clinics = clinicsForArea(location.slug);
  const faqs = locationFaqs(location);
  const rating = branchRating(location);
  const hero = branchHero(location.slug);
  const consultPhoto = branchConsult(location.slug);

  const [openTime, closeTime] = hoursTo24(location.hours);

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalClinic",
      name: `Alleviate Pain Clinic - ${location.name}`,
      description: location.metaDesc,
      address: {
        "@type": "PostalAddress",
        streetAddress: location.street,
        addressLocality: "Bengaluru",
        addressRegion: "Karnataka",
        postalCode: location.postalCode,
        addressCountry: "IN",
      },
      telephone: location.phone,
      url: `${SITE}/${location.slug}/`,
      ...(openTime && closeTime
        ? {
            openingHoursSpecification: {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
              opens: openTime,
              closes: closeTime,
            },
          }
        : {}),
      // Only a branch's OWN verified rating goes in here. Emitting the
      // site-wide average as this location's AggregateRating misrepresents it
      // to patients and breaks Google's structured-data rules; the visible
      // badge falls back to site-wide wording instead, which is true.
      ...(location.rating && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: String(location.rating.score),
          reviewCount: String(location.rating.count),
        },
      }),
      medicalSpecialty: "PainMedicine",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Our Clinics", item: `${SITE}/our-clinics/` },
        { "@type": "ListItem", position: 3, name: location.name, item: `${SITE}/${location.slug}/` },
      ],
    },
    faqJsonLd(faqs),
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
          {/* HERO — the same photographic treatment as the condition pages, with
              the branch's own details standing in for the condition's. */}
          <section className="relative overflow-hidden bg-azure text-white">
            <HeroBanner desktop={hero.desktop} mobile={hero.mobile} />
            <div className="relative mx-auto flex max-w-content flex-wrap items-start gap-[52px] px-6 pb-[64px] pt-9 max-[900px]:gap-7 max-[600px]:pb-12 max-[600px]:pt-8">
              <div data-stagger className="min-w-[320px] max-w-[760px] flex-1 basis-[480px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-[#e9f1f0]">
                  <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                  ALLEVIATE {location.name.toUpperCase()}
                </div>
                <h1 className="mt-5 text-[46px] font-thin leading-[1.1] tracking-[-.2px] max-[600px]:text-[34px]">
                  Pain Clinic in {location.name}, Bengaluru
                </h1>
                <p className="mt-3 text-[19px] font-semibold leading-[1.4] text-lime max-[600px]:text-[17px]">
                  Expert non-surgical pain treatment near you
                </p>
                <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                  Specialist, non-surgical care for chronic and acute pain - joint, spine, muscle
                  and nerve-related - from one coordinated team across{" "}
                  <span className="font-semibold text-white">5 clinics in Bangalore</span>.
                </p>

                <HeroPoints points={locationHeroPoints(location)} />

                <LaneLink
                  lane="book"
                  href="#consult"
                  location="location_hero"
                  page={lanes.page}
                  className="press mt-6 inline-flex items-center gap-2 rounded-[10px] bg-lime px-[26px] py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover max-[600px]:w-full max-[600px]:justify-center"
                >
                  Book Your Consultation
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 5v14M5 12l7 7 7-7" />
                  </svg>
                </LaneLink>

                {/* Phone only. The address and opening hours were cut from the
                    hero on request — both still appear in full in the "Visit us"
                    card and the BranchVisit block further down, and in the
                    MedicalClinic JSON-LD, so NAP consistency is unaffected. */}
                <div className="mt-6 flex flex-col gap-2 text-[15px] text-[#c9d8dc]">
                  <p className="flex items-center gap-2">
                    <PhoneIcon size={16} />
                    <LaneLink
                      lane="call"
                      href={location.phoneHref}
                      location="location_hero"
                      page={lanes.page}
                      className="font-semibold text-white hover:text-lime"
                    >
                      {location.phone}
                    </LaneLink>
                  </p>
                </div>

                {/* Trust pair — rating and accreditation, as on the condition pages. */}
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

          {/* Lead capture — one scroll from the hero, the same split the
              condition pages use: consulting-room photo beside the form. */}
          <section id="consult" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto flex max-w-content flex-wrap items-stretch gap-[52px] px-6 max-[900px]:gap-8">
              <div className="min-w-[320px] flex-1 basis-[440px] max-[900px]:hidden">
                <Photo
                  src={consultPhoto}
                  alt={photoAlt(location.slug, consultPhoto, `Consultation at Alleviate ${location.name}`)}
                  className="h-full min-h-[420px] w-full rounded-[20px]"
                  sizes="(max-width: 900px) 100vw, 45vw"
                />
              </div>
              <div className="min-w-[320px] flex-1 basis-[440px]">
                <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                  Book your consultation
                </div>
                <h2 className="mt-3 text-[32px] font-extrabold tracking-[-.6px] text-azure max-[600px]:text-[25px]">
                  Speak to a pain specialist in {location.name}
                </h2>
                <p className="mt-3 text-[16px] leading-[1.6] text-body">
                  Share a few details and our team will call you back to arrange a time at the{" "}
                  {location.name} clinic.
                </p>
                <div className="mt-6">
                  <BookingForm
                    concernDefault="Pain Consultation"
                    branchDefault={location.name}
                    variant="framed"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Quick links into the four clinic pages nested under this branch. */}
          {clinics.length ? (
            <section className="border-b border-card-border bg-white">
              <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
                <span className="text-[14.5px] font-semibold text-azure">
                  Looking for treatment for a specific pain?
                </span>
                <ul className="flex flex-wrap gap-2">
                  {clinics.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={clinicPath(c)}
                        className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13.5px] font-semibold text-azure transition-colors hover:border-teal hover:text-teal"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {/* Intro + the branch's NAP card */}
          <section className="mx-auto grid max-w-content grid-cols-[1.5fr_1fr] gap-10 px-6 py-14 max-[900px]:grid-cols-1 max-[600px]:py-10">
            <div>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                In {location.name}
              </div>
              <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[27px]">
                Non-Surgical Pain Treatment in {location.name}
              </h2>
              <p className="mt-5 text-[17px] leading-[1.7] text-body">
                Living with persistent pain affects your work, sleep, mobility and everyday
                activities. At Alleviate Pain Clinic in {location.name}, we focus on identifying the
                underlying cause of pain before recommending treatment.
              </p>
              <p className="mt-4 text-[17px] leading-[1.7] text-body">{location.intro}</p>
              <p className="mt-4 text-[17px] leading-[1.7] text-body">
                The goal is not simply to reduce pain temporarily, but to help you improve movement
                and return to your normal activities. Depending on your diagnosis, your treatment
                plan may include:
              </p>
              <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-[10px] max-[600px]:grid-cols-1">
                {modalities.map((m) => (
                  <li key={m} className="flex items-start gap-[10px] text-[15.5px] leading-[1.5] text-body">
                    <span className="mt-[2px] flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                      <CheckIcon size={12} />
                    </span>
                    {m}
                  </li>
                ))}
              </ul>
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="location_body"
                page={lanes.page}
                className="press mt-8 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book an Appointment
              </LaneLink>
            </div>

            <aside className="flex h-fit flex-col gap-5">
              <div className="rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm">
                <div className="mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint text-azure">
                  <PinIcon size={22} />
                </div>
                <h2 className="text-[17px] font-bold text-azure">Visit us</h2>
                <address className="mt-2 not-italic text-[14.5px] leading-[1.6] text-muted">
                  {location.address}
                </address>
                <p className="mt-3 text-[14px] text-muted">
                  {DAYS}, {location.hours}
                </p>
                <LaneLink
                  lane="call"
                  href={location.phoneHref}
                  location="clinic_visit_card"
                  page={lanes.page}
                  className="mt-3 block text-[15px] font-bold text-teal"
                >
                  {location.phone}
                </LaneLink>
                <GoogleRating rating={rating} href={reviewHref(location)} variant="inline" />
                <a
                  href={mapsHref(location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 block text-[14.5px] font-bold text-teal"
                >
                  Get Directions →
                </a>
              </div>

              {/* Fills the gutter the h-fit card leaves beside a much taller
                  prose column — with patients rather than whitespace. */}
              <BranchVideoRail videos={generalPatientVideos} />
            </aside>
          </section>

          {/* The four specialty clinics, then the wider condition list. */}
          <BranchClinics location={location} />

          <SectionCTA
            text={`Not sure what's causing your pain? Book a consultation at ${location.name}. Our specialists will assess your symptoms and recommend the right treatment path.`}
            bookHref={lanes.bookHref}
            page={lanes.page}
            phone={location.phone}
            phoneHref={location.phoneHref}
          />

          {/* Browse by body area, then the treatments themselves. */}
          <BranchTreatments location={location} />

          {/* Why this branch, then what treatment actually looks like. */}
          <BranchJourney location={location} />

          {/* Meet the specialists */}
          <Team />

          {/* A branch hub covers everything we treat, not one body part, so
              these carry the condition-agnostic spread from data/generalVideos.ts
              — the same reels the home page uses — rather than the per-condition
              clips the twenty clinic pages show. */}
          <ConditionVideos
            label="Pain"
            videos={generalDoctorVideos}
            eyebrow="From Our Specialists"
            ariaLabel="Videos from our specialists"
            title={
              <>
                <span className="text-teal">Listen</span>{" "}
                <span className="text-azure">From Our Doctors</span>
              </>
            }
          />

          <Reviews />

          <ConditionVideos
            label="Patient"
            videos={generalPatientVideos}
            title={
              <>
                <span className="text-teal">Happy</span>{" "}
                <span className="text-azure">Patients</span>
              </>
            }
          />

          {/* Address, hours, phone — then the other four branches. */}
          <BranchVisit location={location} lanes={lanes} />

          <ArticleFaqs faqs={faqs} heading={`Frequently asked questions about Alleviate ${location.name}`} />

          {/* Final CTA band */}
          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div className="max-w-[620px]">
                <h2 className="text-[26px] font-bold text-white max-[600px]:text-[21px]">
                  Living with pain? Start with the right assessment.
                </h2>
                <p className="mt-2 text-[15.5px] leading-[1.6] text-[#c9d8dc]">
                  You don&apos;t have to keep adapting your life around persistent pain. Speak with
                  our specialists at Alleviate {location.name} about what may be causing it and
                  which treatment options may be appropriate for you.
                </p>
                <div className="mt-3 flex items-center gap-2 text-[14px] text-mint">
                  <Stars size={15} color="#d2fba4" />
                  <span>{rating.score} · {rating.count} Google reviews{rating.isOwn ? ` at ${location.name}` : " across Bangalore"}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="location_cta"
                  page={lanes.page}
                  className="press rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book an Appointment
                </LaneLink>
                <LaneLink
                  lane="call"
                  href={location.phoneHref}
                  location="location_cta"
                  page={lanes.page}
                  className="press inline-flex items-center gap-[8px] rounded-[10px] border-[1.5px] border-white/35 px-6 py-[14px] font-sans text-[15px] font-bold text-white hover:bg-white/10"
                >
                  <PhoneIcon size={17} />
                  {location.phone}
                </LaneLink>
                <LaneLink
                  lane="whatsapp"
                  href={whatsappHref(lanes.waMessage)}
                  location="location_cta"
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

        <Footer location={location} />
      </div>
      <MobileCTABar lanes={lanes} phone={location.phone} phoneHref={location.phoneHref} />
      <FloatingCall page={lanes.page} phone={location.phone} phoneHref={location.phoneHref} />
    </>
  );
}

/**
 * "9:30 am - 7 pm" -> ["09:30", "19:00"] for openingHoursSpecification.
 * Returns [null, null] if the string isn't in that shape, so the schema block
 * is simply omitted rather than emitting a wrong time.
 */
function hoursTo24(hours: string): [string | null, string | null] {
  const parts = hours.split("-").map((p) => p.trim());
  if (parts.length !== 2) return [null, null];
  const to24 = (t: string): string | null => {
    const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(t);
    if (!m) return null;
    let h = Number(m[1]) % 12;
    if (m[3].toLowerCase() === "pm") h += 12;
    return `${String(h).padStart(2, "0")}:${m[2] ?? "00"}`;
  };
  const open = to24(parts[0]);
  const close = to24(parts[1]);
  return open && close ? [open, close] : [null, null];
}
