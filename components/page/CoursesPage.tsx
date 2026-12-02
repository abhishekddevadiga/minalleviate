import PageShell from "@/components/page/PageShell";
import PersonCard from "@/components/page/PersonCard";
import SectionHeading from "@/components/ui/SectionHeading";
import {
  coursesHero, overview, objectives, topics, courseDate,
  agenda, facultySlugs, brochure,
} from "@/data/courses";
import { aboutRelated, ABOUT_HERO } from "@/data/aboutPage";
import { ArrowUpRight, CheckIcon } from "@/components/icons";

/**
 * /courses — the two-day hands-on musculoskeletal ultrasound course.
 *
 * The migration kept the prose but lost the three things someone decides to
 * attend on: who teaches it, what happens hour by hour, and the brochure. The
 * agenda was two Elementor tab tables, which a text pass reads as a run of
 * loose words, so it came through as nothing at all.
 *
 * Both days render as real tables — the agenda is read by scanning down a time
 * column, and stacking it into cards would destroy that. Each scrolls inside
 * its own container on narrow screens.
 */
export default function CoursesPage() {
  return (
    <PageShell
      slug="courses"
      heroImage={ABOUT_HERO}
      name="Courses"
      eyebrow={coursesHero.eyebrow}
      title="Musculoskeletal Ultrasound: Upper and Lower Extremities"
      lead="A two-day hands-on course with a 1:1 faculty-to-participant scanning ratio, on live models and patients."
      ctaHeading={<>Want a place on the <span className="text-lime">next course</span>?</>}
      related={aboutRelated("courses")}
    >
      {/* Overview */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-7">
            <div>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                Overview
              </div>
              <h2 className="mt-3 text-[30px] font-light leading-[1.2] tracking-[-.3px] text-azure max-[600px]:text-[24px]">
                {overview.heading}
              </h2>
              <a
                href={brochure}
                className="press mt-7 inline-flex items-center gap-2 rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Download the course brochure
                <ArrowUpRight size={16} />
              </a>
              <div className="mt-8 rounded-[16px] border border-card-border bg-cream p-6">
                <h3 className="text-[15px] font-bold uppercase tracking-[1.4px] text-teal">Course date</h3>
                <p className="mt-2 text-[15.5px] leading-[1.6] text-body">{courseDate}</p>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              {overview.paragraphs.map((p) => (
                <p key={p} className="text-[16px] leading-[1.7] text-body">{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Objectives + topics */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-9">
            <div>
              <h2 className="text-[28px] font-light leading-[1.2] text-azure max-[600px]:text-[23px]">
                Objectives
              </h2>
              <ul className="mt-6 flex flex-col gap-4">
                {objectives.map((o) => (
                  <li key={o} className="flex gap-3 text-[15.5px] leading-[1.6] text-body">
                    <span className="mt-[3px] shrink-0 text-teal">
                      <CheckIcon size={17} />
                    </span>
                    {o}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-[28px] font-light leading-[1.2] text-azure max-[600px]:text-[23px]">
                Topics
              </h2>
              <ol className="mt-6 grid grid-cols-2 gap-x-7 gap-y-3 max-[600px]:grid-cols-1">
                {topics.map((t, i) => (
                  <li key={t} className="flex gap-3 text-[15px] leading-[1.55] text-body">
                    <span className="shrink-0 font-display text-[15px] font-medium text-teal">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Agenda */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow="Agenda"
            title="Two days, eight sessions"
            intro="Every lecture is followed by hands-on scanning, except the two interventional blocks that close each day."
            maxWidth={740}
            className="mb-11"
          />

          <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            {agenda.map((d) => (
              <div key={d.day}>
                <h3 className="mb-4 text-[15px] font-bold uppercase tracking-[1.6px] text-teal">{d.day}</h3>
                <div className="overflow-x-auto rounded-[16px] border border-card-border">
                  <table className="w-full min-w-[420px] border-collapse text-left">
                    <thead>
                      <tr className="bg-azure text-white">
                        <th className="px-5 py-[14px] text-[13.5px] font-bold">Time</th>
                        <th className="px-5 py-[14px] text-[13.5px] font-bold">Session</th>
                        <th className="px-5 py-[14px] text-[13.5px] font-bold">Region</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.rows.map((r, i) =>
                        r.kind === "break" ? (
                          <tr key={i} className="border-t border-card-border bg-mint-2">
                            <td colSpan={3} className="px-5 py-[10px] text-center text-[13px] font-bold uppercase tracking-[1.4px] text-teal">
                              {r.label}
                            </td>
                          </tr>
                        ) : (
                          <tr key={i} className="border-t border-card-border bg-white">
                            <td className="whitespace-nowrap px-5 py-4 align-top text-[14.5px] font-bold text-azure">
                              {r.time}
                            </td>
                            <td className="px-5 py-4 align-top">
                              <div className="text-[14.5px] font-bold text-azure">{r.session}</div>
                              <div className="mt-[3px] text-[13.5px] leading-[1.5] text-muted">{r.detail}</div>
                              {r.handsOn && (
                                <div className="mt-2 inline-flex rounded-full bg-mint px-[10px] py-[3px] text-[12px] font-bold text-teal">
                                  Hands-on scanning
                                </div>
                              )}
                            </td>
                            <td className="px-5 py-4 align-top text-[14px] text-body">{r.region}</td>
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Faculty */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow="Faculty"
            title="Who teaches the course"
            intro="A 1:1 faculty-to-participant ratio on every hands-on block."
            maxWidth={700}
            className="mb-11"
          />
          <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {facultySlugs.map((slug) => (
              <PersonCard key={slug} slug={slug} />
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
