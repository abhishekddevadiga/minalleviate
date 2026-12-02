import type { Metadata } from "next";
import Link from "next/link";
import NabhTile from "@/components/ui/NabhTile";
import PageShell from "@/components/page/PageShell";
import { ABOUT_HERO, aboutRelated } from "@/data/aboutPage";
import { site } from "@/data/site";
import TeamTabs from "@/components/team/TeamTabs";
import { Photo } from "@/components/ui/Photo";
import { teamGroups, resolveMember } from "@/data/team";
import { ArrowUpRight } from "@/components/icons";

/** Initials for the avatar fallback (drops Dr./Ms. titles). */
function initials(name: string): string {
  const parts = name.replace(/^(Dr\.?|Ms\.?|Mr\.?)\s+/i, "").split(/\s+/);
  return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
}

/** Anchor id for a role group — "Pain Management Specialists" → "pain-management-specialists". */
function groupId(category: string): string {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const metadata: Metadata = {
  title: "Our Team - Non-Surgical Pain Specialists | Alleviate Pain Clinic",
  description:
    "Meet the Alleviate team - pain physicians, orthopaedic and spine specialists, physiotherapists, nutritionists and psychologists delivering non-surgical pain care across Bangalore.",
};

export default function OurTeamPage() {
  return (
    <PageShell
      slug="our-team"
      heroImage={ABOUT_HERO}
      name="Our Team"
      activeLabel="Doctors"
      eyebrow="Our Team"
      title="Meet our non-surgical pain specialists"
      lead={
        <>
          One coordinated team - pain physicians, orthopaedic and spine specialists,
          physiotherapists, nutritionists and psychologists - treating pain at its{" "}
          <span className="font-semibold text-lime">root</span> across{" "}
          <span className="font-semibold text-white">{site.clinicList.length} clinics in Bangalore</span>.
        </>
      }
      heroBelow={<NabhTile />}
      ctaHeading={<>Book a consultation with <span className="text-lime">our team</span></>}
      related={aboutRelated("our-team")}
      showReviews={false}
    >
<TeamTabs
            tabs={teamGroups.map((g) => ({
              id: groupId(g.category),
              label: g.category,
              count: g.members.length,
            }))}
          />

          {/* Roster — grouped by role */}
          <section className="mx-auto max-w-content px-6 py-14 max-[600px]:py-10">
            {teamGroups.map((group) => (
              <div
                key={group.category}
                id={groupId(group.category)}
                className="mb-12 last:mb-0"
                // Clears the header + sticky tab bar, whose combined height the
                // bar itself measures and publishes.
                style={{ scrollMarginTop: "var(--team-tabs-offset, 160px)" }}
              >
                <h2 className="text-[22px] font-bold text-azure max-[600px]:text-[19px]">
                  {group.category}
                </h2>
                <div className="mt-6 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {group.members.map((m) => {
                    const person = resolveMember(m);
                    const card = (
                      <>
                        <Photo
                          src={person.img}
                          alt={person.name}
                          label={initials(person.name)}
                          className="mb-4 h-[76px] w-[76px] shrink-0 rounded-full"
                          imgClassName="object-top"
                          sizes="76px"
                        />
                        <h3 className="text-[16px] font-bold text-azure">{person.name}</h3>
                        {person.quals && (
                          <p className="mt-1 text-[13px] leading-[1.45] text-muted">{person.quals}</p>
                        )}
                        {person.hasProfile && (
                          <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                            View profile
                            <ArrowUpRight size={15} />
                          </span>
                        )}
                      </>
                    );
                    return person.hasProfile ? (
                      <Link
                        key={person.name}
                        href={person.href}
                        className="group flex h-full flex-col rounded-[14px] border border-card-border bg-white p-5 transition-colors hover:border-teal"
                      >
                        {card}
                      </Link>
                    ) : (
                      <div
                        key={person.name}
                        className="flex h-full flex-col rounded-[14px] border border-card-border bg-white p-5"
                      >
                        {card}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
    </PageShell>
  );
}
