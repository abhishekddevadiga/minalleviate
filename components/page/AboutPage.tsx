import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import PersonCard from "@/components/page/PersonCard";
import SectionHeading from "@/components/ui/SectionHeading";
import NabhTile from "@/components/ui/NabhTile";
import AwardVideo from "@/components/awards/AwardVideo";
import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import {
  aboutHero,
  managementSection,
  teamSection,
  awardsSection,
  testimonialsSection,
  locateSection,
  aboutRelated,
  ABOUT_HERO,
} from "@/data/aboutPage";
import { awards } from "@/data/awards";
import { aboutTestimonials } from "@/data/testimonials";
import { locations, mapsHref } from "@/data/locations";
import { branchThumb, galleryAlt, photoAlt } from "@/data/branchImages";
import { ArrowUpRight, PinIcon } from "@/components/icons";
import { Photo } from "@/components/ui/Photo";

/**
 * /about-us — the six sections the live WordPress page carries, in its order:
 * hero, founders, specialists, awards, patient words, branches.
 *
 * The migration flattened all of this into headings and loose paragraphs: the
 * founders lost their photographs, the specialists' qualifications came through
 * as four unattributed strings, and the patient quotes lost every name. Each
 * section below is rebuilt from the roster, awards and testimonials data rather
 * than from that scrape, so it stays correct as those change.
 */
export default function AboutPage() {
  return (
    <PageShell
      slug="about-us"
      heroImage={ABOUT_HERO}
      name="About Us"
      eyebrow={aboutHero.eyebrow}
      title={aboutHero.title}
      lead={aboutHero.lead}
      heroBelow={<NabhTile />}
      ctaHeading={<>Ready to talk to a <span className="text-lime">pain specialist</span>?</>}
      related={aboutRelated("about-us")}
      showReviews={false}
    >
      {/* Founders */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-6">
            <div>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                {managementSection.eyebrow}
              </div>
              <h2 className="mt-3 text-[36px] font-light leading-[1.15] tracking-[-.4px] text-azure max-[600px]:text-[27px]">
                {managementSection.title}
              </h2>
            </div>
            <div className="flex flex-col gap-4 self-center">
              {managementSection.body.map((p) => (
                <p key={p} className="text-[16.5px] leading-[1.7] text-body">{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-11 grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {managementSection.slugs.map((slug, i) => (
              <PersonCard key={slug} slug={slug} priority={i === 0} />
            ))}
          </div>

          <Link
            href="/management-team/"
            className="mt-8 inline-flex items-center gap-1 text-[15px] font-bold text-teal hover:underline"
          >
            Read the founders&rsquo; vision and mission
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* Specialists */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow={teamSection.eyebrow}
            title={teamSection.title}
            intro={teamSection.body}
            maxWidth={760}
          />
          <div className="mt-11 grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {teamSection.slugs.map((slug) => (
              <PersonCard key={slug} slug={slug} />
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link
              href="/our-team/"
              className="press inline-flex items-center gap-2 rounded-full bg-ink px-7 py-[14px] font-sans text-[15px] font-bold text-white hover:bg-black"
            >
              Meet the whole team
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Awards */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading eyebrow={awardsSection.eyebrow} title={awardsSection.title} maxWidth={720} />
          <div className="mt-11 grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {awards.map((a) => (
              <article
                key={a.title}
                className="flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-cream"
              >
                {a.youtube ? (
                  <AwardVideo youtube={a.youtube} title={a.title} />
                ) : (
                  <Photo
                    src={a.img}
                    alt={`${a.title} - Alleviate Pain Clinic`}
                    label={a.title}
                    className="aspect-[16/9] w-full"
                    sizes="(max-width: 900px) 100vw, 380px"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-[17px] font-bold leading-[1.35] text-azure">{a.title}</h3>
                  {(a.org || a.year) && (
                    <p className="mt-[6px] text-[13px] font-semibold uppercase tracking-[1.2px] text-teal">
                      {[a.org, a.year].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-body">{a.blurb}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link href="/awards/" className="inline-flex items-center gap-1 text-[15px] font-bold text-teal hover:underline">
              All awards and recognition
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Patient words */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow={testimonialsSection.eyebrow}
            title={testimonialsSection.title}
            maxWidth={720}
          />
          <div className="mt-11 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {aboutTestimonials.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm"
              >
                <Stars size={16} color={STAR_GOLD} />
                <blockquote className="mt-4 flex-1 text-[15px] leading-[1.65] text-body">
                  {t.text}
                </blockquote>
                <figcaption className="mt-5 text-[15px] font-bold text-azure">{t.name}</figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link href="/testimonials/" className="inline-flex items-center gap-1 text-[15px] font-bold text-teal hover:underline">
              Read all patient stories
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading title={locateSection.title} intro={locateSection.intro} maxWidth={620} />
          <div className="mt-11 grid grid-cols-5 gap-4 max-[900px]:grid-cols-3 max-[600px]:grid-cols-1">
            {locations.map((l) => (
              <div
                key={l.slug}
                className="flex flex-col overflow-hidden rounded-[16px] border border-card-border bg-cream"
              >
                <Photo
                  src={branchThumb(l.slug)}
                  alt={photoAlt(l.slug, branchThumb(l.slug), galleryAlt(l.slug, l.name))}
                  label={l.name}
                  className="h-[150px] w-full"
                  sizes="(max-width: 900px) 100vw, 230px"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-mint text-azure">
                    <PinIcon size={19} />
                  </div>
                  <Link href={`/${l.slug}/`} className="text-[17px] font-bold text-azure hover:text-teal">
                    {l.name}
                  </Link>
                  <p className="mt-[6px] flex-1 text-[13.5px] leading-[1.5] text-muted">{l.area}</p>
                  <a
                    href={mapsHref(l)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-bold text-teal hover:underline"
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
    </PageShell>
  );
}
