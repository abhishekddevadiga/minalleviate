import Image from "next/image";
import PageShell from "@/components/page/PageShell";
import SectionHeading from "@/components/ui/SectionHeading";
import { Photo } from "@/components/ui/Photo";
import {
  affiliatesHero, whoWeAre, whyChooseUs, prpSection, prpBenefits,
  punjabSection, partnerClinics,
} from "@/data/affiliates";
import { aboutRelated, ABOUT_HERO } from "@/data/aboutPage";
import LaneLink from "@/components/ui/LaneLink";
import { pageLanes } from "@/data/conversion";
import { ArrowUpRight, PhoneIcon, PinIcon } from "@/components/icons";

/**
 * /affiliates — the Amandeep Hospital partnership.
 *
 * The migrated version had the two opening paragraphs and four bare addresses.
 * Missing were the five PRP benefit cards (icon widgets, invisible to a text
 * scrape), every clinic's phone number, and the link to Amandeep — so the page
 * listed four clinics a reader had no way to contact.
 *
 * The benefit icons are the source's own 512px line-art PNGs rather than the
 * site's SVG icon set: they are a matched set drawn for these five points, and
 * no equivalent exists in components/icons.tsx.
 */
export default function AffiliatesPage() {
  const lanes = pageLanes("affiliates", "Affiliates");

  return (
    <PageShell
      slug="affiliates"
      heroImage={ABOUT_HERO}
      name="Affiliates"
      eyebrow={affiliatesHero.eyebrow}
      title={affiliatesHero.title}
      lead="Amandeep Hospital and Alleviate Pain Clinic, together across Punjab and Jammu - non-surgical chronic pain care built on nine years of PRP practice."
      ctaHeading={<>Pain care <span className="text-lime">near you</span>, north India</>}
      related={aboutRelated("affiliates")}
    >
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          {/* At the file's own dimensions rather than in a fixed band. Photo
              hardcodes object-cover and merges caller classes after it, so the
              object-contain this used to pass never won — a wordmark in a
              full-width 200px box was being cropped as well as washed out. */}
          <div className="flex justify-center">
            <Image
              src={affiliatesHero.img}
              alt={affiliatesHero.imgAlt}
              width={affiliatesHero.imgWidth}
              height={affiliatesHero.imgHeight}
              sizes="(max-width: 600px) 90vw, 470px"
              className="h-auto w-full max-w-[470px]"
              priority
            />
          </div>

          <div className="mt-12 grid grid-cols-2 gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-8">
            {[whoWeAre, whyChooseUs].map((s) => (
              <div key={s.heading}>
                <h2 className="text-[28px] font-light leading-[1.2] text-azure max-[600px]:text-[23px]">
                  {s.heading}
                </h2>
                <p className="mt-4 text-[16.5px] leading-[1.7] text-body">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRP benefits */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading eyebrow="Platelet-Rich Plasma" title={prpSection.heading} maxWidth={720} />

          <div className="mt-11 grid grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start gap-10 max-[900px]:grid-cols-1">
            <Photo
              src={prpSection.img}
              alt="PRP therapy at Amandeep Hospital & Alleviate Pain Clinic"
              label="PRP therapy"
              className="h-[380px] w-full rounded-[18px] bg-white max-[900px]:h-[260px]"
              sizes="(max-width: 900px) 100vw, 420px"
            />

            <div className="grid grid-cols-2 gap-5 max-[600px]:grid-cols-1">
              {prpBenefits.map((b) => (
                <div
                  key={b.title}
                  className="flex flex-col rounded-[16px] border border-card-border bg-white p-6"
                >
                  <span className="mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-[13px] bg-mint">
                    <Image src={b.icon} alt="" width={24} height={24} className="h-[24px] w-[24px]" />
                  </span>
                  <h3 className="text-[16.5px] font-bold leading-[1.35] text-azure">{b.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.6] text-body">{b.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Punjab & Jammu clinics */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow={punjabSection.eyebrow}
            title={punjabSection.heading}
            maxWidth={820}
          />

          {/* Same mark and same size as the one the page opens with — two
              sizes of one logo on a single page reads as an accident. */}
          <div className="mt-9 flex justify-center">
            <Image
              src={punjabSection.logo}
              alt={punjabSection.logoAlt}
              width={punjabSection.logoWidth}
              height={punjabSection.logoHeight}
              sizes="(max-width: 600px) 90vw, 470px"
              className="h-auto w-full max-w-[470px]"
            />
          </div>

          <div className="mt-11 grid grid-cols-4 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {partnerClinics.map((c) => (
              <div
                key={c.name}
                className="flex flex-col rounded-[16px] border border-card-border bg-cream p-6"
              >
                <div className="mb-4 flex h-[40px] w-[40px] items-center justify-center rounded-[12px] bg-mint text-azure">
                  <PinIcon size={20} />
                </div>
                <h3 className="text-[18px] font-bold text-azure">{c.name}</h3>
                <p className="mt-2 flex-1 text-[14px] leading-[1.6] text-muted">{c.address}</p>
                <a
                  href={`tel:${c.tel}`}
                  className="mt-4 inline-flex items-center gap-2 text-[14.5px] font-bold text-teal hover:underline"
                >
                  <PhoneIcon size={15} />
                  {c.phone}
                </a>
                {/* The live page gives every clinic its own booking button, not
                    just a number. Through LaneLink so these convert like every
                    other CTA on the site rather than being untracked. */}
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location={`affiliates_${c.name.toLowerCase().replace(/\s+/g, "_")}`}
                  page={lanes.page}
                  className="press mt-4 inline-flex justify-center rounded-[10px] bg-lime px-4 py-[11px] font-sans text-[14px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book an Appointment
                </LaneLink>
              </div>
            ))}
          </div>

          <a
            href={punjabSection.partnerHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 inline-flex items-center gap-1 text-[15px] font-bold text-teal hover:underline"
          >
            Visit Amandeep Hospital
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>
    </PageShell>
  );
}
