import PageShell from "@/components/page/PageShell";
import PersonCard from "@/components/page/PersonCard";
import SectionHeading from "@/components/ui/SectionHeading";
import NabhTile from "@/components/ui/NabhTile";
import { ABOUT_HERO, aboutRelated, managementSection } from "@/data/aboutPage";
import { managementHero, foundersHeading, intro, visionMission, whyHeading, whyReasons } from "@/data/managementTeam";

/**
 * /management-team.
 *
 * Previously the generic MigratedPage shell: four headings and a bullet list in
 * an 820px column under a 1200px hero, with a 610x778 portrait squeezed into a
 * landscape slot — the narrowest, emptiest page on the site, and one that named
 * the founders without showing them.
 *
 * Same words, four bands at full content width, and the founders where they
 * belong. The three PersonCards resolve from the shared roster, so this page
 * and the About Us founders section can't drift apart.
 */
export default function ManagementTeamPage() {
  return (
    <PageShell
      slug="management-team"
      heroImage={ABOUT_HERO}
      name="Management Team"
      eyebrow={managementHero.eyebrow}
      title={managementHero.title}
      lead={managementHero.lead}
      heroBelow={<NabhTile />}
      ctaHeading={<>Talk to the team behind <span className="text-lime">Alleviate</span></>}
      related={aboutRelated("management-team")}
      showReviews={false}
    >
      {/* Founders */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <div className="grid grid-cols-2 gap-12 max-[900px]:grid-cols-1 max-[900px]:gap-6">
            <h2 className="text-[34px] font-light leading-[1.15] tracking-[-.4px] text-azure max-[600px]:text-[26px]">
              {foundersHeading}
            </h2>
            <div className="flex flex-col gap-4 self-center">
              {intro.map((p) => (
                <p key={p.slice(0, 40)} className="text-[16.5px] leading-[1.7] text-body">{p}</p>
              ))}
            </div>
          </div>

          <div className="mt-11 grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {managementSection.slugs.map((slug, i) => (
              <PersonCard key={slug} slug={slug} priority={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* Vision & mission */}
      <section className="bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <div className="grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            {visionMission.map((v) => (
              <div
                key={v.heading}
                className="rounded-[18px] border border-card-border bg-white p-9 max-[600px]:p-7"
              >
                <h2 className="text-[24px] font-light leading-[1.25] text-azure max-[600px]:text-[20px]">
                  {v.heading}
                </h2>
                <div className="mt-4 h-px w-16 bg-mint" />
                <p className="mt-5 text-[16px] leading-[1.7] text-body">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why we do what we do */}
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow="Our Purpose"
            title={whyHeading}
            intro="Five reasons Alleviate exists, and what we set out to change about pain care in India."
            maxWidth={720}
            className="mb-11"
          />
          <ol className="grid grid-cols-5 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {whyReasons.map((r, i) => (
              <li key={r.slice(0, 40)} className="rounded-[16px] border border-card-border bg-cream p-6">
                <span className="font-display text-[30px] font-medium leading-none text-teal">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-4 text-[14.5px] leading-[1.6] text-body">{r}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </PageShell>
  );
}
