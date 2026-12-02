import Link from "next/link";
import type { Location } from "@/data/locations";
import { treatmentIndex } from "@/data/treatments";
import { conditionGroups } from "@/data/locationContent";
import SectionHeading from "@/components/ui/SectionHeading";
import { ArrowUpRight, CheckIcon } from "@/components/icons";

/**
 * "Find treatment for your pain" (browse the condition hubs by body area) and
 * then the treatments themselves. Both link only to pages that exist — the
 * groups map onto real condition hubs, the cards onto data/treatments.ts.
 */
export default function BranchTreatments({ location }: { location: Location }) {
  return (
    <>
      <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow="Browse by area"
            title="Find Treatment for Your Pain"
            intro="Start from where it hurts - each area leads to the conditions we treat and how."
            className="mb-[46px]"
          />
          <div
            data-stagger
            className="grid grid-cols-5 gap-[18px] max-[900px]:grid-cols-3 max-[600px]:grid-cols-1"
          >
            {conditionGroups.map((g) => (
              <div
                key={g.title}
                className="flex flex-col rounded-[16px] border border-card-border bg-cream px-[22px] py-[26px] shadow-card-sm"
              >
                <h3 className="text-[18px] font-bold text-azure">{g.title}</h3>
                <ul className="mt-4 flex flex-1 flex-col gap-[10px]">
                  {g.items.map((i) => (
                    <li key={i} className="flex items-start gap-[9px] text-[14.5px] leading-[1.5] text-body">
                      <span className="mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                        <CheckIcon size={11} />
                      </span>
                      {i}
                    </li>
                  ))}
                </ul>
                <Link
                  href={g.href}
                  className="mt-5 inline-flex items-center gap-[5px] text-[13.5px] font-bold text-teal hover:underline"
                >
                  {g.label} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow="Once your diagnosis is confirmed"
            title={`Advanced Non-Surgical Pain Treatments in ${location.name}`}
            intro="Once the cause of your pain has been identified, our specialists may recommend one or more of these approaches, based on your condition."
            maxWidth={720}
            className="mb-[46px]"
          />
          <div
            data-stagger
            className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
          >
            {treatmentIndex.map((t) => (
              <Link
                key={t.slug}
                href={`/${t.slug}/`}
                className="hover-lift group flex flex-col rounded-[18px] border border-card-border bg-white p-7 shadow-card-sm transition-colors hover:border-teal"
              >
                <h3 className="text-[17.5px] font-bold leading-[1.35] text-azure">{t.name}</h3>
                {t.blurb && (
                  <p className="mt-2 flex-1 text-[14.5px] leading-[1.6] text-body">{t.blurb}</p>
                )}
                <span className="mt-5 inline-flex items-center gap-[6px] text-[14px] font-bold text-teal">
                  Learn more
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link
              href="/treatment/"
              className="press inline-flex rounded-[11px] bg-lime px-7 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
            >
              Explore all treatments
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
