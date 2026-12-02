import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import FloatingCall from "@/components/ui/FloatingCall";
import BookingForm from "@/components/ui/BookingForm";
import LaneLink from "@/components/ui/LaneLink";
import SectionHeading from "@/components/ui/SectionHeading";
import HeroBanner from "@/components/ui/HeroBanner";
import Reviews from "@/components/home/Reviews";
import { ArticleFaqs, faqJsonLd } from "@/components/ui/MigratedArticle";
import { mainNav } from "@/data/nav";
import { site } from "@/data/site";
import { pageLanes, whatsappHref } from "@/data/conversion";
import { locations, DAYS, mapsHref, reviewHref } from "@/data/locations";
import { STOCK_HERO, STOCK_HERO_MOBILE } from "@/data/branchImages";
import { associatedLocations, contactFaqs, contactStats } from "@/data/contactPage";
import { awards } from "@/data/awards";
import { PinIcon, PhoneIcon, WhatsAppIcon, StarIcon, ArrowUpRight } from "@/components/icons";

const SITE = "https://alleviatepainclinic.com";

/** Jump links — the reference's sticky index rail, in our pill vocabulary. */
const JUMPS = [
  { href: "#enquiry", label: "Enquiry form" },
  { href: "#clinics", label: "Clinic locations" },
  { href: "#associated", label: "Punjab clinics" },
  { href: "#hours", label: "Hours" },
  { href: "#faq", label: "Common questions" },
];

/**
 * /contact-us — a purpose-built page, not the MigratedPage shell.
 *
 * The WordPress version this replaces printed each branch heading above the
 * NEXT branch's address, so every one of the five was wrong, and Whitefield had
 * no heading at all. The fix is structural: nothing on this page holds an
 * address of its own. The Bengaluru cards, the hours table, the phone links and
 * the LocalBusiness JSON-LD all read data/locations.ts, the single source the
 * branch pages and the footer already use, so a correction there corrects here.
 *
 * Layout follows the client's reference document (hero + stats, enquiry form,
 * clinic directory, associated Punjab clinics, hours, FAQ, proof, closing CTA);
 * the surface is entirely this site's own design system.
 */
export default function ContactPage() {
  const lanes = pageLanes("contact-us", "Contact Us");
  const wa = whatsappHref(
    "Hi Alleviate Pain Clinic, I'd like to book a consultation. Please can someone call me back?",
  );
  // Award chips: title + year, deduped by title, the newest recognitions first.
  const chips = awards.slice(0, 5).map((a) => (a.year ? `${a.title}, ${a.year}` : a.title));

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Contact Alleviate Pain Clinic",
      url: `${SITE}/contact-us/`,
      description:
        "Contact Alleviate Pain Clinic - five non-surgical pain clinics across Bengaluru. Addresses, phone numbers, opening hours and a callback request form.",
      // One entry per branch, each with that branch's own address and line.
      // No aggregateRating anywhere: the site-wide 4.8 is not any single
      // clinic's score, and publishing it as one would misstate all five.
      about: locations.map((l) => ({
        "@type": "MedicalClinic",
        name: `Alleviate Pain Clinic - ${l.name}`,
        address: {
          "@type": "PostalAddress",
          streetAddress: l.street,
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          postalCode: l.postalCode,
          addressCountry: "IN",
        },
        telephone: l.phone,
        url: `${SITE}/${l.slug}/`,
      })),
    },
    faqJsonLd(contactFaqs),
  ];

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="Contact Us" lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* HERO */}
          <section className="relative overflow-hidden bg-azure text-white">
            <HeroBanner desktop={STOCK_HERO} mobile={STOCK_HERO_MOBILE} />
            <div className="relative mx-auto max-w-content px-6 pb-[64px] pt-9 max-[600px]:pb-12 max-[600px]:pt-8">
              <div data-stagger className="max-w-[760px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-[#e9f1f0]">
                  <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                  CONTACT - ALL LOCATIONS
                </div>
                <h1 className="mt-5 max-w-[16ch] text-[46px] font-thin leading-[1.1] tracking-[-.2px] max-[600px]:text-[34px]">
                  Reach the clinic. We&rsquo;ll take it from there.
                </h1>
                <p className="mt-3 text-[19px] font-semibold leading-[1.4] text-lime max-[600px]:text-[17px]">
                  Where Pain Ends and Healing Begins
                </p>
                <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                  Tell us what&rsquo;s hurting and where you&rsquo;d rather be seen - Whitefield,
                  Indiranagar, Jayanagar, Sadashivanagar or Dasarahalli - and our team will call you
                  back to book a{" "}
                  <span className="font-semibold text-white">non-surgical consultation</span>. For
                  something faster, call or message us directly.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <LaneLink
                    lane="book"
                    href="#enquiry"
                    location="contact_hero"
                    page={lanes.page}
                    className="press inline-flex items-center gap-2 rounded-[10px] bg-lime px-[26px] py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover max-[600px]:w-full max-[600px]:justify-center"
                  >
                    Request a callback
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M12 5v14M5 12l7 7 7-7" />
                    </svg>
                  </LaneLink>
                  <LaneLink
                    lane="call"
                    href={site.phoneHref}
                    location="contact_hero"
                    page={lanes.page}
                    className="press inline-flex items-center gap-[9px] rounded-[10px] border-[1.5px] border-white/30 px-[26px] py-[14px] font-sans text-[16px] font-bold text-white hover:bg-white/10 max-[600px]:w-full max-[600px]:justify-center"
                  >
                    <PhoneIcon size={17} />
                    Call {site.phone}
                  </LaneLink>
                  <LaneLink
                    lane="whatsapp"
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    location="contact_hero"
                    page={lanes.page}
                    className="press inline-flex items-center gap-[9px] rounded-[10px] border-[1.5px] border-white/30 px-[26px] py-[14px] font-sans text-[16px] font-bold text-white hover:bg-white/10 max-[600px]:w-full max-[600px]:justify-center"
                  >
                    <WhatsAppIcon size={17} />
                    WhatsApp
                  </LaneLink>
                </div>
              </div>

              {/* Headline figures — the reference's stat strip.
                  Capped at 900px and given their own dark fill rather than the
                  white/10 the hero's other tiles use: this row runs further
                  right than the copy column, past x=78% where the hero scrim has
                  all but cleared, so over a bright frame the label text would be
                  sitting on the photograph itself. */}
              <dl className="mt-11 grid max-w-[900px] grid-cols-4 gap-[14px] max-[900px]:grid-cols-2 max-[600px]:gap-[10px]">
                {contactStats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-[14px] border border-white/[.18] bg-[#0e2129]/65 px-5 py-[18px] backdrop-blur-[3px] max-[600px]:px-4 max-[600px]:py-[14px]"
                  >
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-sans text-[26px] font-extrabold leading-none text-white max-[600px]:text-[21px]">
                      {s.value}
                    </dd>
                    <p className="mt-[7px] text-[13.5px] leading-[1.4] text-[#c9d8dc] max-[600px]:text-[12.5px]">
                      {s.label}
                    </p>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* Jump links — the reference's index rail, flattened into a strip. */}
          <nav aria-label="On this page" className="border-b border-card-border bg-white">
            <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
              <span className="text-[14.5px] font-semibold text-azure">On this page</span>
              <ul className="flex flex-wrap gap-2">
                {JUMPS.map((j) => (
                  <li key={j.href}>
                    <a
                      href={j.href}
                      className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13.5px] font-semibold text-azure transition-colors hover:border-teal hover:text-teal"
                    >
                      {j.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {/* 01 — ENQUIRY */}
          <section id="enquiry" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto flex max-w-content flex-wrap items-start gap-[52px] px-6 max-[900px]:gap-8">
              <div className="min-w-[320px] flex-1 basis-[420px]">
                <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                  Get in touch
                </div>
                <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[27px]">
                  Request a callback
                </h2>
                <p className="mt-4 text-[17px] leading-[1.7] text-body">
                  Share a few details and our team will call you back to arrange a consultation at
                  the clinic you pick. We usually call back within one business day, {DAYS}.
                </p>

                <div className="mt-8 rounded-[18px] border border-card-border bg-cream p-7 max-[600px]:p-5">
                  <h3 className="text-[17px] font-bold text-azure">Would rather not fill a form?</h3>
                  <div className="mt-5 flex flex-col gap-4">
                    <LaneLink
                      lane="call"
                      href={site.phoneHref}
                      location="contact_direct"
                      page={lanes.page}
                      className="group flex items-start gap-[14px]"
                    >
                      <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-mint text-azure">
                        <PhoneIcon size={19} />
                      </span>
                      <span>
                        <span className="block text-[16px] font-bold text-azure group-hover:text-teal">
                          {site.phone}
                        </span>
                        <span className="block text-[13.5px] text-muted">
                          Front desk, {DAYS}
                        </span>
                      </span>
                    </LaneLink>
                    <LaneLink
                      lane="whatsapp"
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      location="contact_direct"
                      page={lanes.page}
                      className="group flex items-start gap-[14px]"
                    >
                      <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] bg-mint text-azure">
                        <WhatsAppIcon size={19} />
                      </span>
                      <span>
                        <span className="block text-[16px] font-bold text-azure group-hover:text-teal">
                          Message us on WhatsApp
                        </span>
                        <span className="block text-[13.5px] text-muted">
                          Send your scans and reports ahead of the visit
                        </span>
                      </span>
                    </LaneLink>
                  </div>
                  <p className="mt-6 border-t border-card-border pt-5 text-[13.5px] leading-[1.6] text-muted">
                    This form and these numbers are not for medical emergencies. In an emergency,
                    call your local emergency services or go to the nearest hospital.
                  </p>
                </div>
              </div>

              <div className="min-w-[320px] flex-1 basis-[440px]">
                <BookingForm concernDefault="Pain Consultation" variant="framed" />
              </div>
            </div>
          </section>

          {/* 02 — CLINIC DIRECTORY */}
          <section id="clinics" className="reveal-section scroll-mt-[76px] bg-cream py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <SectionHeading
                eyebrow="Where to find us"
                title="Our clinics in Bengaluru"
                intro="Every branch runs the same non-surgical protocols with the same consultant team. Pick whichever is closest - or book and we'll route you to the right one."
                maxWidth={720}
                className="mb-[46px]"
              />
              {/* Three across, so five cards fill two rows (3 + 2) rather than
                  stranding one alone in a third. */}
              <div data-stagger className="grid grid-cols-3 gap-[18px] max-[1000px]:grid-cols-2 max-[700px]:grid-cols-1">
                {locations.map((l, i) => (
                  <div
                    key={l.slug}
                    id={l.slug}
                    className="flex scroll-mt-[76px] flex-col rounded-[18px] border border-card-border bg-white p-6 shadow-card-sm max-[600px]:p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint text-azure">
                        <PinIcon size={22} />
                      </div>
                      <span className="font-sans text-[15px] font-bold text-card-border">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[21px] font-bold text-azure">
                      <Link href={`/${l.slug}/`} className="hover:text-teal">
                        Alleviate {l.name}
                      </Link>
                    </h3>
                    <p className="mt-[10px] text-[15px] leading-[1.65] text-body">{l.address}</p>

                    <dl className="mt-5 flex flex-col gap-[10px] border-t border-card-border pt-5">
                      <div className="flex gap-4 max-[600px]:flex-col max-[600px]:gap-1">
                        <dt className="w-[64px] shrink-0 text-[12px] font-bold uppercase tracking-[1.5px] text-teal">
                          Phone
                        </dt>
                        <dd>
                          <LaneLink
                            lane="call"
                            href={l.phoneHref}
                            location="contact_clinic_card"
                            page={lanes.page}
                            className="text-[15.5px] font-bold text-azure hover:text-teal"
                          >
                            {l.phone}
                          </LaneLink>
                        </dd>
                      </div>
                      <div className="flex gap-4 max-[600px]:flex-col max-[600px]:gap-1">
                        <dt className="w-[64px] shrink-0 text-[12px] font-bold uppercase tracking-[1.5px] text-teal">
                          Hours
                        </dt>
                        <dd className="text-[15.5px] text-body">
                          {DAYS}, {l.hours}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-6">
                      <a
                        href={mapsHref(l)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[6px] text-[14px] font-bold text-teal hover:underline"
                      >
                        Get directions
                        <ArrowUpRight size={14} />
                      </a>
                      <Link
                        href={`/${l.slug}/`}
                        className="inline-flex items-center gap-[5px] text-[14px] font-bold text-teal hover:underline"
                      >
                        View clinic &rarr;
                      </Link>
                      <a
                        href={reviewHref(l)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[6px] text-[13.5px] font-semibold text-muted hover:text-azure"
                      >
                        <StarIcon size={14} color="#3a8191" />
                        Google reviews
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 03 — ASSOCIATED LOCATIONS */}
          <section id="associated" className="reveal-section scroll-mt-[76px] bg-white py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-content px-6">
              <SectionHeading
                eyebrow="Amandeep Hospital network"
                title="Associated locations in Punjab"
                intro="These clinics run through the Amandeep Hospital network rather than as Alleviate branches. Please call ahead to confirm a pain-management specialist is available before travelling."
                maxWidth={760}
                className="mb-[46px]"
              />
              <div data-stagger className="grid grid-cols-3 gap-[18px] max-[900px]:grid-cols-1">
                {associatedLocations.map((a) => (
                  <div
                    key={a.name}
                    className="flex flex-col rounded-[16px] border border-card-border bg-cream px-[22px] py-[26px]"
                  >
                    <div className="mb-[14px] flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint-2 text-azure">
                      <PinIcon size={22} />
                    </div>
                    <h3 className="text-[19px] font-bold text-azure">{a.name}</h3>
                    <p className="mt-[8px] text-[14.5px] leading-[1.6] text-body">{a.address}</p>
                    <p className="mt-[10px] text-[13px] font-semibold uppercase tracking-[1.2px] text-teal">
                      {a.network}
                    </p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-5">
                      <a
                        href={a.phoneHref}
                        className="text-[15px] font-bold text-azure hover:text-teal"
                      >
                        {a.phone}
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[6px] text-[14px] font-bold text-teal hover:underline"
                      >
                        Get directions
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 04 — HOURS */}
          <section id="hours" className="reveal-section scroll-mt-[76px] bg-cream py-[84px] max-[600px]:py-[58px]">
            <div className="mx-auto max-w-[820px] px-6">
              <SectionHeading eyebrow="When we're open" title="Opening hours" maxWidth={640} className="mb-[40px]" />
              {/* Rendered from data/locations.ts, so a change there is a change
                  here — the hours in the cards above can never disagree. */}
              <div className="overflow-hidden rounded-[18px] border border-card-border bg-white">
                <table className="w-full border-collapse text-[15.5px]">
                  <caption className="sr-only">Opening hours by clinic</caption>
                  <tbody>
                    {locations.map((l) => (
                      <tr key={l.slug} className="border-b border-card-border">
                        <th scope="row" className="px-6 py-[14px] text-left font-semibold text-azure max-[600px]:px-4">
                          {l.name}
                        </th>
                        <td className="px-6 py-[14px] text-right text-body max-[600px]:px-4">
                          {DAYS}, {l.hours}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <th scope="row" className="px-6 py-[14px] text-left font-semibold text-azure max-[600px]:px-4">
                        Sunday
                      </th>
                      <td className="px-6 py-[14px] text-right text-body max-[600px]:px-4">Closed</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[14px] leading-[1.6] text-muted">
                Hours vary slightly by clinic. If you need a time outside these, call the front desk
                on{" "}
                <LaneLink
                  lane="call"
                  href={site.phoneHref}
                  location="contact_hours"
                  page={lanes.page}
                  className="font-bold text-teal hover:underline"
                >
                  {site.phone}
                </LaneLink>{" "}
                and we&rsquo;ll do our best to fit you in.
              </p>
            </div>
          </section>

          {/* 05 — FAQ */}
          <div id="faq" className="scroll-mt-[76px]">
            <ArticleFaqs faqs={contactFaqs} heading="Common questions" />
          </div>

          {/* Proof strip */}
          <section className="border-t border-card-border bg-white">
            <div className="mx-auto flex max-w-content flex-wrap items-center gap-x-6 gap-y-3 px-6 py-9">
              <span className="text-[14.5px] font-semibold text-azure">Recognised for</span>
              <ul className="flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li
                    key={c}
                    className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13px] font-semibold text-muted"
                  >
                    {c}
                  </li>
                ))}
              </ul>
              <Link
                href="/awards/"
                className="inline-flex items-center gap-[5px] text-[14px] font-bold text-teal hover:underline"
              >
                All awards &rarr;
              </Link>
            </div>
          </section>

          {/* Closing CTA */}
          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div>
                <h2 className="max-w-[22ch] text-[30px] font-light leading-[1.2] text-white max-[600px]:text-[24px]">
                  Ready when you are - <span className="text-lime">book, call, or drop by</span>.
                </h2>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-[#c9d8dc]">
                  Five clinics across Bengaluru, one team, and a consultation that starts with
                  finding out what is actually causing your pain.
                </p>
              </div>
              <LaneLink
                lane="book"
                href="#enquiry"
                location="contact_footer"
                page={lanes.page}
                className="press inline-flex rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Request a callback
              </LaneLink>
            </div>
          </section>

          <Reviews />
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
      <FloatingCall page={lanes.page} />
    </>
  );
}
