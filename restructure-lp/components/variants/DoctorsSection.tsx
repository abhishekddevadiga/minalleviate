"use client";

import type { Ref } from "react";
import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import Registration from "@/restructure-lp/components/doctor/Registration";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { VideoRow } from "@/restructure-lp/components/sections/InteractiveBands";
import { has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, headGap, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import { useSectionRef, useVariant } from "./VariantContext";
import { DoctorsCarousel, DoctorsFaces, DoctorsStack, initials, TEAM_PHOTO } from "./cards/Doctors";
import DoctorsReel from "./cards/DoctorsReel";
import DoctorsStage from "./cards/DoctorsStage";

export type DoctorsProps = {
  doctors: NonNullable<LandingRecord["doctors"]>;
  doctorVideos?: LandingRecord["doctorVideos"];
  hub: boolean;
};

/** "Our doctors": the team photo, the doctor grid and "Hear from our doctors". LandingBody draws it only when the list has items. */
export default function DoctorsSection(props: DoctorsProps) {
  const variant = useVariant("doctors");
  const ref = useSectionRef("doctors");
  switch (variant) {
    case "carousel3d":
      return <DoctorsCarousel ref={ref} {...props} />;
    case "faces":
      return <DoctorsFaces ref={ref} {...props} />;
    case "stack":
      return <DoctorsStack ref={ref} {...props} />;
    case "reel":
      return <DoctorsReel ref={ref} {...props} />;
    case "stage":
      return <DoctorsStage ref={ref} {...props} />;
    case "grid":
      return <DoctorsCurrent ref={ref} {...props} big />;
    default:
      return <DoctorsCurrent ref={ref} {...props} />;
  }
}

/**
 * `current`: the grid of photos, names and credentials. `grid` (`big`) is the
 * same grid with each photo as wide as its column, so it lines up with the
 * text under it: the -treatment pages (restructure-lp/pages.ts, 28 Oct 2026).
 */
function DoctorsCurrent({ ref, doctors, doctorVideos, hub, big = false }: DoctorsProps & { ref: Ref<HTMLElement>; big?: boolean }) {
  const size = big ? "aspect-square w-full" : "mx-auto h-[148px] w-[148px]";
  // The site pages (the hubs) draw small grey copy darker than the landing
  // pages do: the client found it hard to read. The landing pages keep the
  // design the client approved for the ads.
  const readLight = hub ? copyLight : mutedLight;
  return (
    <section ref={ref} className={`reveal-section bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        {/* The ad pages keep the client's heading. A site page makes no
            comparison with other practices (NMC clause 8.3(ii)). */}
        {/* The team photograph beside the heading, at the client's
            request (call notes of 19 Oct 2026): doctors and staff at the
            Sadashivanagar reception, under the Alleviate sign. */}
        <div className="grid grid-cols-[1fr_minmax(0,480px)] items-center gap-10 max-[900px]:grid-cols-1 max-[900px]:gap-7">
          {hub ? (
            <SectionHead kicker="The team" title="Our doctors" light />
          ) : (
            <SectionHead kicker="Our doctors" title="Real credentials, not one doctor stretched thin" light />
          )}
          <Photo
            src={TEAM_PHOTO}
            alt="Doctors and staff of Alleviate Pain Clinic at the Sadashivanagar reception"
            className="aspect-[3/2] w-full rounded-[20px] shadow-card"
            sizes="(max-width: 900px) 100vw, 480px"
          />
        </div>
        <div
          data-stagger
          // Wrap with fixed widths rather than a grid, so an incomplete last
          // row would sit centred. Eight fill it: 4 + 4, and 2 x 4 on a phone.
          className={`${headGap} flex flex-wrap justify-center gap-x-8 gap-y-11 max-[600px]:gap-x-5 max-[600px]:gap-y-8`}
        >
          {doctors.map((d) => (
            <div
              key={d.slug}
              className="w-[calc((100%-96px)/4)] text-center max-[900px]:w-[calc((100%-32px)/2)] max-[600px]:w-[calc((100%-20px)/2)]"
            >
              {/* The reference drew these as initials because it had no
                  photography. We have it — public/images/doctors/*.webp — so
                  the initials are only the fallback. `object-top` keeps
                  the crop on the face rather than the middle of the frame. */}
              {d.img ? (
                // Empty alt: the name is printed under the photograph.
                // A rounded square, not a circle. The doctors photographed
                // at the clinic have a wider square crop (`tile`) that
                // shows the Alleviate sign behind them (call notes of
                // 19 Oct 2026).
                <Photo
                  src={d.tile ?? d.img}
                  alt=""
                  className={`${size} rounded-[20px] bg-white`}
                  imgClassName={d.tile ? undefined : "object-top"}
                  sizes={big ? "(max-width: 900px) 50vw, 270px" : "148px"}
                />
              ) : (
                <span className={`${size} flex items-center justify-center rounded-[20px] bg-teal font-display text-[30px] font-light text-white`}>
                  {initials(d.name)}
                </span>
              )}
              <h3 className="mt-[18px] font-sans text-[16px] font-bold text-azure">{d.name}</h3>
              <p className={`mt-2 text-[14px] leading-[1.55] ${readLight}`}>{d.quals}</p>
              <Registration value={d.registration} className={`mt-1 text-[13px] leading-[1.45] ${readLight}`} />
            </div>
          ))}
        </div>

        {/* "Hear from our doctors": their educational clips, at the
            client's request (call of 19 Oct 2026). Filtered by
            `adSafeVideos`. No patient clips (NMC 8.1(v), 8.1(xi)). */}
        {has(doctorVideos) && (
          <div className="mt-14 max-[600px]:mt-10">
            <VideoRow label="Hear from our doctors" videos={doctorVideos} />
          </div>
        )}
      </div>
    </section>
  );
}
