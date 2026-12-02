import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { homeLanes } from "@/data/conversion";
import { locations, googleUrlFor } from "@/data/locations";
import { clinics, clinicHub, clinicPath } from "@/data/clinics";
import { ArrowUpRight } from "@/components/icons";

// Directory for the /our-clinics tree: five branches, each linking to its
// condition-specific pages. The live hub carries no real copy beyond a list,
// so the framing here is authored and the branch data comes from locations.ts.
export const metadata: Metadata = {
  title: clinicHub.metaTitle || "Our Clinics in Bengaluru | Alleviate Pain Clinic",
  description:
    clinicHub.metaDesc ||
    "Five Alleviate Pain Clinic branches across Bengaluru — Whitefield, Indiranagar, Jayanagar, Sadashivanagar and Dasarahalli.",
  alternates: { canonical: "/our-clinics/" },
};

export default function Page() {
  return (
    <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
      <Header nav={mainNav} activeLabel="Clinics" lanes={homeLanes} topVariant="home" />

      <main className="bg-cream">
        {/* No visible breadcrumb: the hero opens the page directly. Any
            BreadcrumbList JSON-LD on the page is kept — it drives the trail
            shown in search results, which is independent of the on-page one. */}

        <section className="mx-auto max-w-content px-6 py-12 max-[600px]:py-8">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">Where to find us</div>
          <h1 className="mt-3 max-w-[20ch] text-[40px] font-extrabold leading-[1.1] tracking-[-.8px] text-azure max-[600px]:text-[28px]">
            Five clinics across Bengaluru
          </h1>
          <p className="mt-4 max-w-[64ch] text-[17px] leading-[1.7] text-body">
            Every branch runs the same non-surgical protocols with the same consultant team.
            Pick whichever is closest — or book and we&rsquo;ll route you to the right one.
          </p>
          <LaneLink
            lane="book"
            href={homeLanes.bookHref}
            location="clinics_index_hero"
            page="our-clinics"
            className="press mt-7 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
          >
            Book a Consultation
          </LaneLink>
        </section>

        <section className="border-t border-card-border bg-white">
          <div className="mx-auto flex max-w-content flex-col gap-10 px-6 py-14 max-[600px]:py-10">
            {locations.map((loc) => {
              const branchClinics = clinics.filter((c) => c.area === loc.slug);
              return (
                <div key={loc.slug} className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="text-[26px] font-extrabold tracking-[-.3px] text-azure max-[600px]:text-[21px]">
                      <Link href={`/${loc.slug}/`} className="hover:text-teal">{loc.name}</Link>
                    </h2>
                    <a
                      href={googleUrlFor(loc.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[14px] font-bold text-teal hover:underline"
                    >
                      Directions
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                  <p className="text-[15px] leading-[1.6] text-muted">{loc.address}</p>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {branchClinics.map((c) => (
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
              );
            })}
          </div>
        </section>

        <Reviews />
      </main>

      <Footer />
      <MobileCTABar lanes={homeLanes} />
    </div>
  );
}
