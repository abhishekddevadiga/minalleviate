import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { treatmentLanes } from "@/data/conversion";
import { treatmentHubs, standaloneTreatments, treatmentsByParent } from "@/data/treatments";
import { ArrowUpRight } from "@/components/icons";

// The live /treatment/ page is a bare directory with no real copy, so this is
// authored rather than migrated: the hubs with their procedures listed inline,
// then the standalone therapies.
export const metadata: Metadata = {
  title: "Non-Surgical Pain Treatments in Bangalore | Alleviate Pain Clinic",
  description:
    "Image-guided injections, regenerative medicine, radiofrequency ablation, endoscopic spine procedures and physiotherapy — the full range of non-surgical pain treatments at Alleviate Pain Clinic.",
  alternates: { canonical: "/treatment/" },
};

export default function Page() {
  const lanes = treatmentLanes("index", "your treatment options");

  return (
    <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
      <Header nav={mainNav} activeLabel="Treatments" lanes={lanes} topVariant="home" />

      <main className="bg-cream">
        {/* No visible breadcrumb: the hero opens the page directly. Any
            BreadcrumbList JSON-LD on the page is kept — it drives the trail
            shown in search results, which is independent of the on-page one. */}

        <section className="mx-auto max-w-content px-6 py-12 max-[600px]:py-8">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            What we do
          </div>
          <h1 className="mt-3 max-w-[20ch] text-[40px] font-extrabold leading-[1.1] tracking-[-.8px] text-azure max-[600px]:text-[28px]">
            Non-surgical &amp; minimally invasive treatments
          </h1>
          <p className="mt-4 max-w-[64ch] text-[17px] leading-[1.7] text-body">
            Most pain can be treated without an operation. We diagnose the exact source of
            your pain, then treat it with the least invasive option that will work — from
            image-guided injections to regenerative medicine and structured physiotherapy.
          </p>
          <LaneLink
            lane="book"
            href={lanes.bookHref}
            location="treatment_index_hero"
            page={lanes.page}
            className="press mt-7 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
          >
            Book a Consultation
          </LaneLink>
        </section>

        <section className="border-t border-card-border bg-white">
          <div className="mx-auto flex max-w-content flex-col gap-10 px-6 py-14 max-[600px]:py-10">
            {treatmentHubs.map((hub) => (
              <div key={hub.slug} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-[26px] font-extrabold tracking-[-.3px] text-azure max-[600px]:text-[21px]">
                    <Link href={`/${hub.slug}/`} className="hover:text-teal">{hub.name}</Link>
                  </h2>
                  <Link
                    href={`/${hub.slug}/`}
                    className="inline-flex items-center gap-1 text-[14px] font-bold text-teal hover:underline"
                  >
                    Overview
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
                {hub.blurb && <p className="max-w-[70ch] text-[16px] leading-[1.7] text-body">{hub.blurb}</p>}
                <ul className="flex flex-wrap gap-2">
                  {treatmentsByParent(hub.slug).map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={`/${hub.slug}/${t.slug}/`}
                        className="inline-flex rounded-full border border-card-border bg-cream px-4 py-[7px] text-[13.5px] font-semibold text-azure transition-colors hover:border-teal hover:text-teal"
                      >
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-card-border bg-cream">
          <div className="mx-auto max-w-content px-6 py-14 max-[600px]:py-10">
            <h2 className="text-[26px] font-extrabold tracking-[-.3px] text-azure max-[600px]:text-[21px]">
              Supporting therapies
            </h2>
            <p className="mt-3 max-w-[70ch] text-[16px] leading-[1.7] text-body">
              Procedures rarely work alone. These run alongside them to keep the result.
            </p>
            <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
              {standaloneTreatments.map((t) => (
                <Link
                  key={t.slug}
                  href={`/${t.slug}/`}
                  className="group flex h-full flex-col rounded-[14px] border border-card-border bg-white p-5 transition-colors hover:border-teal"
                >
                  <h3 className="text-[16px] font-bold leading-[1.35] text-azure">{t.name}</h3>
                  {t.blurb && <p className="mt-2 text-[13.5px] leading-[1.5] text-muted">{t.blurb}</p>}
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                    Read more
                    <ArrowUpRight size={15} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Reviews />
      </main>

      <Footer />
      <MobileCTABar lanes={lanes} />
    </div>
  );
}
