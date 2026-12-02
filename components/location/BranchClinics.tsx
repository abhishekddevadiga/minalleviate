import Link from "next/link";
import type { Location } from "@/data/locations";
import { clinicsForArea, clinicPath } from "@/data/clinics";
import { clinicBlurb, clinicHeroImg } from "@/data/locationContent";
import { conditionMenu } from "@/data/site";
import SectionHeading from "@/components/ui/SectionHeading";
import { Photo } from "@/components/ui/Photo";
import { ArrowUpRight } from "@/components/icons";

/** The four conditions that have a dedicated clinic page under every branch. */
const DEDICATED = ["/knee-pain/", "/back-and-spine-pain/", "/neck-pain/", "/shoulder-pain/"];

/**
 * The two "what we treat here" sections: the four condition clinics nested
 * under this branch (/jayanagar/knee-pain-clinic), then the remaining condition
 * hubs, which are site-wide pages rather than branch pages — so they're framed
 * as "care available at this branch", not as separate local landing pages.
 */
export default function BranchClinics({ location }: { location: Location }) {
  const clinics = clinicsForArea(location.slug);
  const others = conditionMenu.filter((c) => !DEDICATED.includes(c.href));

  return (
    <>
      {clinics.length ? (
        <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
          <div className="mx-auto max-w-content px-6">
            <SectionHeading
              eyebrow={`Our four ${location.name} specialty clinics`}
              title={`Specialist Pain Clinics in ${location.name}`}
              intro={`Not every type of pain needs the same approach. Our ${location.name} clinic provides specialised care across the pain conditions we see most.`}
              maxWidth={700}
              className="mb-[50px]"
            />
            <div
              data-stagger
              className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
            >
              {clinics.map((c) => (
                <Link
                  key={c.slug}
                  href={clinicPath(c)}
                  className="hover-lift group flex flex-col overflow-hidden rounded-[20px] border border-card-border bg-white shadow-card transition-colors hover:border-teal"
                >
                  <Photo
                    src={clinicHeroImg(c.condition)}
                    alt={c.name}
                    className="h-[190px] w-full"
                    sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                  />
                  <div className="flex flex-1 flex-col p-7">
                    <h3 className="text-[18px] font-bold leading-[1.35] text-azure">{c.name}</h3>
                    <p className="mt-3 flex-1 text-[14.5px] leading-[1.6] text-body">
                      {clinicBlurb(c.condition)}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-[6px] text-[14px] font-bold text-teal">
                      View clinic
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Tighter bottom padding than a standalone section: LocationPage always
          follows this with a SectionCTA on the same cream background, so the
          full 84px plus the band's own 36px read as one dead gap. */}
      <section className="reveal-section bg-cream pb-[36px] pt-[84px] max-[600px]:pb-[24px] max-[600px]:pt-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow="Beyond knee, back, neck & shoulder"
            title="Pain Conditions We Treat"
            intro={`Alongside our four specialty clinics, the ${location.name} team provides specialist care for a broad range of pain conditions.`}
            maxWidth={700}
            className="mb-[46px]"
          />
          <div
            data-stagger
            className="grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
          >
            {others.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                className="group flex items-center justify-between gap-3 rounded-[14px] border border-card-border bg-white px-5 py-[18px] transition-colors hover:border-teal"
              >
                <span className="text-[15px] font-semibold text-azure">{c.label}</span>
                <ArrowUpRight size={16} className="shrink-0 text-teal" />
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/conditions/"
              className="inline-flex items-center gap-[6px] text-[15px] font-bold text-teal hover:underline"
            >
              View all conditions
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
