"use client";

import Image from "next/image";
import { useState } from "react";
import VideoModal, { PlayIcon } from "@/components/ui/VideoModal";
import type { HomePatientVideo } from "@/data/homePatientVideos";

/**
 * The patient clips of the home band, as portrait cards. A card is a facade:
 * our own still, and the YouTube player loads only on a click, in the site's
 * lightbox (as the doctor videos). Lime marks the one action, play.
 *
 * Phone: a sideways row that snaps card by card, so the reviews under it
 * stay near. From 768 the three sit in a row. From 1024 they stand as tall
 * as the review beside them, so the two blocks end on one line.
 */
export default function PatientVideos({ videos }: { videos: HomePatientVideo[] }) {
  const [active, setActive] = useState<HomePatientVideo | null>(null);
  return (
    <>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 [scrollbar-width:none] min-[768px]:mx-0 min-[768px]:grid min-[768px]:grid-cols-3 min-[768px]:overflow-visible min-[768px]:px-0 min-[1024px]:h-full">
        {videos.map((v) => (
          <li key={v.id} className="w-[min(62vw,240px)] shrink-0 snap-start min-[768px]:w-auto">
            <button
              type="button"
              data-clip={v.id}
              onClick={() => setActive(v)}
              aria-label={`Play video: ${v.who}, ${v.about.toLowerCase()}`}
              className="group relative block aspect-[3/4] w-full min-[1024px]:aspect-auto min-[1024px]:h-full min-[1024px]:min-h-[300px] cursor-pointer overflow-hidden rounded-[20px] border-0 bg-[#1d3c49] p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#d2fba4]"
            >
              <Image
                src={v.poster}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 767px) 62vw, 240px"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.7,.1,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#16303b]/90 to-transparent" />
              <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                <span className="min-w-0">
                  <span className="block font-sans text-[16px] font-bold leading-tight text-[#f7f5f0]">{v.who}</span>
                  <span className="mt-1 block font-sans text-[13px] font-medium text-[#f7f5f0]/80">{v.about}</span>
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d2fba4] pl-[2px] text-[#16303b] transition-colors duration-200 group-hover:bg-[#bfec8e]">
                  <PlayIcon size={20} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {active && <VideoModal video={{ id: active.id, title: active.title }} onClose={() => setActive(null)} />}
    </>
  );
}
