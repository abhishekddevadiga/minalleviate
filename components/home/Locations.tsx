import Link from "next/link";
import { locations, mapsHref, reviewHref } from "@/data/locations";
import { PinIcon, StarIcon } from "@/components/icons";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Locations() {
  return (
    <section id="locations" className="reveal-section bg-cream py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          eyebrow="Always Nearby"
          title="5 Clinics Across Bangalore"
          intro="Expert pain care close to home - choose the branch most convenient for you."
          className="mb-[50px]"
        />
        <div
          data-stagger
          className="grid grid-cols-5 gap-[18px] max-[900px]:grid-cols-3 max-[600px]:grid-cols-2"
        >
          {locations.map((l) => (
            <div
              key={l.name}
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
  );
}
