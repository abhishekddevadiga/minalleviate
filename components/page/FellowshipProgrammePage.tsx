import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import PersonCard from "@/components/page/PersonCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { Photo } from "@/components/ui/Photo";
import { postBySlug } from "@/data/blog";
import { ABOUT_HERO } from "@/data/aboutPage";
import {
  fellowshipHero, benefits, fellowshipTypes, feesFootnote, criteria, duringFellowship,
  curriculum, clinicalRotation, rotationNotes, educationalActivities, postFellowship,
  facultySlugs, applicationSteps, applicationEmail, applicationForm, courseTile, relatedPosts,
} from "@/data/fellowship";
import { ArrowUpRight, CheckIcon } from "@/components/icons";

/** Section wrapper — alternating cream/white bands, the site's usual rhythm. */
function Band({ tone = "white", children }: { tone?: "white" | "cream"; children: React.ReactNode }) {
  return (
    <section className={`border-t border-card-border ${tone === "white" ? "bg-white" : "bg-cream"}`}>
      <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">{children}</div>
    </section>
  );
}

function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-8 gap-y-4 max-[900px]:grid-cols-1">
      {items.map((b) => (
        <li key={b} className="flex gap-3 text-[15.5px] leading-[1.6] text-body">
          <span className="mt-[3px] shrink-0 text-teal">
            <CheckIcon size={17} />
          </span>
          {b}
        </li>
      ))}
    </ul>
  );
}

/**
 * /fellowship/programme — the Alleviate Pain Medicine Fellowship in full.
 *
 * On WordPress this content lived at
 * /alleviate-pain-medicine-fellowship-programme-2023-24/, which the rebuild
 * 301s onto /fellowship. Keeping it on its own route restores the old site's
 * split — /fellowship is the choice between the fellowship and the two-day
 * course, this is the fellowship itself — while the 301 still lands somewhere
 * that leads here in one click.
 *
 * The two tables are real tables, not stacked cards: fees and rotation weeks
 * are read by comparing across durations, and that comparison is the point.
 * Each scrolls inside its own container on narrow screens.
 */
export default function FellowshipProgrammePage() {
  const posts = relatedPosts.map(postBySlug).filter(Boolean);

  return (
    <PageShell
      slug="fellowship-programme"
      heroImage={ABOUT_HERO}
      name="Fellowship Programme"
      eyebrow="Join Alleviate Pain Medicine"
      title="Fellowship Programme"
      lead={fellowshipHero.lead}
      ctaHeading={<>Questions about the <span className="text-lime">fellowship</span>?</>}
      related={[
        { href: "/fellowship/", label: "Fellowship", note: "The fellowship and the hands-on course." },
        { href: "/courses/", label: "Courses", note: "Two-day hands-on musculoskeletal ultrasound." },
        { href: "/our-team/", label: "Our Team", note: "Every specialist, physiotherapist and nutritionist." },
        { href: "/about-us/", label: "About Us", note: "Who we are and how we treat pain without surgery." },
      ]}
    >
      <Band>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-7">
          <div>
            <h2 className="text-[32px] font-light leading-[1.2] tracking-[-.3px] text-azure max-[600px]:text-[25px]">
              Application for the Alleviate Pain Medicine Fellowship Programme
            </h2>
            <a
              href={applicationForm}
              className="press mt-7 inline-flex items-center gap-2 rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
            >
              Download the application form
              <ArrowUpRight size={16} />
            </a>
            <p className="mt-4 text-[14.5px] text-muted">
              Completed forms go to{" "}
              <a href={`mailto:${applicationEmail}`} className="font-semibold text-teal hover:underline">
                {applicationEmail}
              </a>
            </p>
          </div>
          <div>
            <p className="text-[16.5px] leading-[1.7] text-body">{fellowshipHero.lead}</p>
            <h3 className="mt-8 text-[18px] font-bold text-azure">The fellowship provides</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {benefits.map((b) => (
                <li key={b} className="flex gap-3 text-[15.5px] leading-[1.6] text-body">
                  <span className="mt-[3px] shrink-0 text-teal">
                    <CheckIcon size={17} />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      {/* Fees */}
      <Band tone="cream">
        <SectionHeading
          eyebrow="Fellowship Types"
          title="Durations and fees"
          intro="Pick the length that fits your practice - or ask us about a flexible placement."
          maxWidth={700}
          className="mb-10"
        />
        <div className="overflow-x-auto rounded-[16px] border border-card-border bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="bg-azure text-white">
                <th className="px-6 py-4 text-[14px] font-bold">Duration</th>
                <th className="px-6 py-4 text-[14px] font-bold">Indian students</th>
                <th className="px-6 py-4 text-[14px] font-bold">International students</th>
              </tr>
            </thead>
            <tbody>
              {fellowshipTypes.map((f) => (
                <tr key={f.duration} className="border-t border-card-border">
                  <th scope="row" className="px-6 py-4 text-[15px] font-bold text-azure">{f.duration}</th>
                  {f.usd === null ? (
                    <td colSpan={2} className="px-6 py-4 text-[15px] text-body">{f.inr}</td>
                  ) : (
                    <>
                      <td className="px-6 py-4 text-[15px] text-body">{f.inr}</td>
                      <td className="px-6 py-4 text-[15px] text-body">{f.usd}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[13.5px] text-muted">{feesFootnote}</p>
      </Band>

      {/* Criteria + during */}
      <Band>
        <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-9">
          <div>
            <h2 className="text-[30px] font-light leading-[1.2] text-azure max-[600px]:text-[24px]">
              Eligibility criteria
            </h2>
            <ul className="mt-6 flex flex-col gap-4">
              {criteria.map((c) => (
                <li key={c} className="flex gap-3 text-[15.5px] leading-[1.6] text-body">
                  <span className="mt-[3px] shrink-0 text-teal">
                    <CheckIcon size={17} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="h-fit rounded-[18px] border border-card-border bg-cream p-7">
            <h3 className="text-[19px] font-bold text-azure">During the fellowship</h3>
            <p className="mt-4 text-[15.5px] leading-[1.7] text-body">{duringFellowship}</p>
          </div>
        </div>
      </Band>

      {/* Curriculum */}
      <Band tone="cream">
        <SectionHeading eyebrow="Curriculum" title="What you will cover" maxWidth={640} className="mb-10" />
        <h3 className="text-[19px] font-bold text-azure">Education</h3>
        <div className="mt-6">
          <Ticks items={curriculum} />
        </div>

        <h3 className="mt-12 text-[19px] font-bold text-azure">Clinical rotation</h3>
        <div className="mt-6 overflow-x-auto rounded-[16px] border border-card-border bg-white">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="bg-azure text-white">
                <th className="px-6 py-4 text-[14px] font-bold">Department</th>
                <th className="px-6 py-4 text-[14px] font-bold">1-year fellows</th>
                <th className="px-6 py-4 text-[14px] font-bold">6-month fellows</th>
                <th className="px-6 py-4 text-[14px] font-bold">3-month fellows</th>
              </tr>
            </thead>
            <tbody>
              {clinicalRotation.map((r) => (
                <tr key={r.dept} className="border-t border-card-border">
                  <th scope="row" className="px-6 py-4 text-[15px] font-bold text-azure">{r.dept}</th>
                  <td className="px-6 py-4 text-[15px] text-body">{r.year}</td>
                  <td className="px-6 py-4 text-[15px] text-body">{r.sixMonth}</td>
                  <td className="px-6 py-4 text-[15px] text-body">{r.threeMonth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-6 flex flex-col gap-3">
          {rotationNotes.map((n) => (
            <li key={n} className="flex gap-3 text-[15px] leading-[1.6] text-muted">
              <span className="mt-[3px] shrink-0 text-teal">
                <CheckIcon size={16} />
              </span>
              {n}
            </li>
          ))}
        </ul>
      </Band>

      {/* Activities + post-fellowship */}
      <Band>
        <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-9">
          <div>
            <h2 className="text-[30px] font-light leading-[1.2] text-azure max-[600px]:text-[24px]">
              Additional educational activities
            </h2>
            <div className="mt-7 flex flex-col gap-6">
              {educationalActivities.map((a) => (
                <div key={a.heading} className="border-l-[3px] border-mint pl-5">
                  <h3 className="text-[17px] font-bold text-azure">{a.heading}</h3>
                  <p className="mt-2 text-[15.5px] leading-[1.65] text-body">{a.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="h-fit rounded-[18px] border border-card-border bg-cream p-7">
            <h3 className="text-[19px] font-bold text-azure">Post fellowship</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {postFellowship.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-[1.6] text-body">
                  <span className="mt-[3px] shrink-0 text-teal">
                    <CheckIcon size={16} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Band>

      {/* Faculty */}
      <Band tone="cream">
        <SectionHeading
          eyebrow="Faculty"
          title="Who you will train with"
          intro="The consultants who teach, supervise and sign off on the fellowship."
          maxWidth={700}
          className="mb-11"
        />
        <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {facultySlugs.map((slug) => (
            <PersonCard key={slug} slug={slug} />
          ))}
        </div>
      </Band>

      {/* How to apply */}
      <Band>
        <SectionHeading eyebrow="How to Apply" title="Five steps" maxWidth={560} className="mb-11" />
        <ol className="grid grid-cols-5 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {applicationSteps.map((s, i) => (
            <li key={s} className="rounded-[16px] border border-card-border bg-cream p-6">
              <span className="font-display text-[30px] font-medium leading-none text-teal">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-4 text-[14.5px] leading-[1.6] text-body">{s}</p>
            </li>
          ))}
        </ol>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a
            href={applicationForm}
            className="press inline-flex items-center gap-2 rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
          >
            Download the application form
            <ArrowUpRight size={16} />
          </a>
          <a href={`mailto:${applicationEmail}`} className="text-[15px] font-bold text-teal hover:underline">
            {applicationEmail}
          </a>
        </div>
      </Band>

      {/* The 2-day course + fellowship write-ups */}
      <Band tone="cream">
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 max-[900px]:grid-cols-1">
          <Link
            href={courseTile.href}
            className="group flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-white transition-colors hover:border-teal"
          >
            <Photo
              src={courseTile.img}
              alt={courseTile.title}
              label="Hands-on course"
              className="h-[210px] w-full bg-mint-2"
              sizes="(max-width: 900px) 100vw, 580px"
            />
            <div className="p-7">
              <div className="text-[12.5px] font-bold uppercase tracking-[1.5px] text-teal">
                {courseTile.eyebrow}
              </div>
              <h3 className="mt-2 text-[22px] font-bold leading-[1.3] text-azure group-hover:text-teal">
                {courseTile.title}
              </h3>
              <span className="mt-4 inline-flex items-center gap-1 text-[14.5px] font-bold text-teal">
                See the course
                <ArrowUpRight size={15} />
              </span>
            </div>
          </Link>

          <div className="flex flex-col gap-4">
            <h3 className="text-[19px] font-bold text-azure">From our fellows</h3>
            {posts.map((p) => (
              <Link
                key={p!.slug}
                href={`/blog/${p!.slug}/`}
                className="group flex flex-1 flex-col justify-center rounded-[16px] border border-card-border bg-white p-6 transition-colors hover:border-teal"
              >
                <h4 className="text-[16.5px] font-bold leading-[1.4] text-azure group-hover:text-teal">
                  {p!.title}
                </h4>
                <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-bold text-teal">
                  Read more
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Band>
    </PageShell>
  );
}
