"use client";

import { useState } from "react";
import type { VideoTestimonial } from "@/data/conditionPages";
import VideoModal, {
  PlayIcon,
  InstagramGlyph,
  igGradient,
  isInstagram,
  thumbSrc,
} from "@/components/ui/VideoModal";

/**
 * A compact horizontal reel of patient videos for the branch sidebar.
 *
 * The "Visit us" card is `h-fit` next to a much taller prose column, so it left
 * a tall empty gutter down the right of the page. This fills it with the thing
 * a visitor weighing up a clinic actually wants — other patients — instead of
 * whitespace.
 *
 * Scrolls sideways rather than stacking: a vertical stack of three grew the
 * sidebar taller than the prose beside it, which just moved the whitespace to
 * the other column. Sideways keeps the card a fixed height however many clips
 * it holds, so it can carry six instead of three.
 *
 * Native scroll-snap rather than the arrow-driven Carousel — at sidebar width
 * the arrows would cover most of a card. Each slide is 82% wide so the next one
 * peeks in, which is what tells the reader it scrolls at all.
 *
 * Plays in the same lightbox as every other video on the site.
 */
export default function BranchVideoRail({
  videos,
  heading = "Happy Patient Stories",
  limit = 6,
}: {
  videos: VideoTestimonial[];
  heading?: string;
  limit?: number;
}) {
  const [active, setActive] = useState<VideoTestimonial | null>(null);
  const shown = videos.slice(0, limit);

  if (!shown.length) return null;

  return (
    <>
      <div className="rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm">
        <div className="text-[12px] font-bold uppercase tracking-wide text-teal">{heading}</div>

        <div className="thin-scroll -mx-1 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
          {shown.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActive(v)}
              className="group w-[82%] flex-[0_0_82%] cursor-pointer snap-start border-0 bg-transparent p-0 text-left"
            >
              <div className="relative overflow-hidden rounded-[12px] bg-azure">
                {isInstagram(v) ? (
                  <div
                    className="flex aspect-video w-full flex-col items-center justify-center gap-1 text-white transition-transform duration-300 group-hover:scale-105"
                    style={{ background: igGradient }}
                  >
                    <InstagramGlyph size={24} />
                    <span className="text-[11px] font-bold uppercase tracking-[1.5px]">Instagram</span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumbSrc(v)}
                    alt={v.title}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/15">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 pl-[2px] text-azure shadow-lg transition-transform duration-200 group-hover:scale-110">
                    <PlayIcon size={16} />
                  </span>
                </div>
              </div>
              <div className="mt-2 line-clamp-2 text-[13.5px] font-semibold leading-[1.4] text-azure group-hover:text-teal">
                {v.title}
              </div>
            </button>
          ))}
        </div>
      </div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </>
  );
}
