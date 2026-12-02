import Link from "next/link";
import type { Location } from "@/data/locations";
import { DAYS, otherLocations, mapsHref, reviewHref } from "@/data/locations";
import type { LaneConfig } from "@/data/conversion";
import LaneLink from "@/components/ui/LaneLink";
import SectionHeading from "@/components/ui/SectionHeading";
import BranchGallery from "@/components/location/BranchGallery";
import { PinIcon, PhoneIcon, StarIcon } from "@/components/icons";

/**
 * The NAP block — the reason someone arriving from the Google listing is here —
 * followed by the other four branches. We never name a locality we don't have a
 * clinic in: "near you" means one of our own five, not an invented catchment.
 */
export default function BranchVisit({
  location,
  lanes,
}: {
  location: Location;
  lanes: LaneConfig;
}) {
  const others = otherLocations(location.slug);

  return (
    <>
      <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow="Come see us"
            title={`Visit Alleviate Pain Clinic in ${location.name}`}
            maxWidth={720}
            className="mb-[46px]"
          />
          <div className="mx-auto max-w-[860px] rounded-[20px] border border-card-border bg-cream p-9 shadow-card-sm max-[600px]:p-6">
            <div className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-mint text-azure">
              <PinIcon size={24} />
            </div>
            <h3 className="mt-5 text-[22px] font-bold text-azure">Alleviate {location.name}</h3>
            <dl className="mt-5 flex flex-col gap-4">
              <div className="flex gap-4 max-[600px]:flex-col max-[600px]:gap-1">
                <dt className="w-[92px] shrink-0 text-[13px] font-bold uppercase tracking-[1.5px] text-teal">
                  Address
                </dt>
                <dd className="text-[16px] leading-[1.65] text-body">{location.address}</dd>
              </div>
              <div className="flex gap-4 max-[600px]:flex-col max-[600px]:gap-1">
                <dt className="w-[92px] shrink-0 text-[13px] font-bold uppercase tracking-[1.5px] text-teal">
                  Phone
                </dt>
                <dd>
                  <LaneLink
                    lane="call"
                    href={location.phoneHref}
                    location="branch_visit"
                    page={lanes.page}
                    className="text-[16px] font-bold text-azure hover:text-teal"
                  >
                    {location.phone}
                  </LaneLink>
                </dd>
              </div>
              <div className="flex gap-4 max-[600px]:flex-col max-[600px]:gap-1">
                <dt className="w-[92px] shrink-0 text-[13px] font-bold uppercase tracking-[1.5px] text-teal">
                  Hours
                </dt>
                <dd className="text-[16px] leading-[1.65] text-body">
                  {DAYS}, {location.hours}
                </dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="branch_visit"
                page={lanes.page}
                className="press inline-flex rounded-[11px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book an appointment
              </LaneLink>
              <a
                href={mapsHref(location)}
                target="_blank"
                rel="noopener noreferrer"
                className="press inline-flex items-center rounded-[11px] border-[1.5px] border-azure/25 px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:bg-azure/[.05]"
              >
                Get directions
              </a>
              <LaneLink
                lane="call"
                href={location.phoneHref}
                location="branch_visit_cta"
                page={lanes.page}
                className="press inline-flex items-center gap-[8px] rounded-[11px] border-[1.5px] border-azure/25 px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:bg-azure/[.05]"
              >
                <PhoneIcon size={17} className="text-teal" />
                Call the clinic
              </LaneLink>
            </div>
          </div>
        </div>
      </section>

      <BranchGallery slug={location.slug} name={location.name} />

      <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow="Always nearby"
            title="Our Other Clinics in Bengaluru"
            intro={`If ${location.name} isn't the most convenient for you, the same team and the same treatments are available at our other branches.`}
            maxWidth={700}
            className="mb-[46px]"
          />
          <div
            data-stagger
            className="grid grid-cols-4 gap-[18px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
          >
            {others.map((l) => (
              <div
                key={l.slug}
                className="flex flex-col rounded-[16px] border border-card-border bg-white px-[22px] py-[26px] shadow-card-sm"
              >
                <div className="mb-[14px] flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-mint text-azure">
                  <PinIcon size={22} />
                </div>
                <Link href={`/${l.slug}/`} className="text-[18px] font-bold text-azure hover:text-teal">
                  {l.name}
                </Link>
                <p className="mt-[6px] text-[14px] leading-[1.5] text-muted">{l.area}</p>
                <Link
                  href={`/${l.slug}/`}
                  className="mt-[10px] inline-flex items-center gap-[5px] text-[13.5px] font-bold text-teal hover:underline"
                >
                  View clinic →
                </Link>
                <a
                  href={reviewHref(l)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-[14px] inline-flex items-center gap-[6px] text-[13px] font-semibold text-muted hover:text-azure"
                >
                  <StarIcon size={14} color="#3a8191" />
                  Google Reviews
                </a>
                <a
                  href={mapsHref(l)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-[5px] whitespace-nowrap pt-[12px] text-[14px] font-bold text-teal"
                >
                  Get Directions →
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
