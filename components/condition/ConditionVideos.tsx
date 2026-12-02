"use client";

import { useState, type ReactNode } from "react";
import Carousel from "@/components/ui/Carousel";
import type { VideoTestimonial } from "@/data/conditionPages";
import VideoModal, {
  PlayIcon,
  InstagramGlyph,
  igGradient,
  isInstagram,
  thumbSrc,
} from "@/components/ui/VideoModal";

/**
 * Real YouTube video testimonials. Clicking a thumbnail plays the clip in an
 * on-site modal (embedded youtube-nocookie player) — no redirect to YouTube.
 */
export default function ConditionVideos({
  label,
  videos,
  eyebrow = "Video Testimonials",
  title,
  ariaLabel,
  tone = "cream",
}: {
  label: string;
  videos: VideoTestimonial[];
  /** Section kicker. Defaults to the patient-testimonial copy. */
  eyebrow?: string;
  /** Heading override. Falls back to "Watch Their {label} Recovery". */
  title?: ReactNode;
  /**
   * Screen-reader name for the carousel. Defaults to the testimonial wording;
   * the "Listen From Our Doctors" reels pass their own, because those are
   * educational clips from the specialists, not patient testimonials.
   */
  ariaLabel?: string;
  /**
   * Band colour. Cream is the default and what every condition page uses;
   * /video-spotlight stacks two of these reels back to back and needs the
   * second on white, or the two read as one very long section.
   */
  tone?: "cream" | "white";
}) {
  const [active, setActive] = useState<VideoTestimonial | null>(null);

  return (
    <section className={`reveal-section py-[88px] max-[600px]:py-[58px] ${tone === "white" ? "bg-white" : "bg-cream"}`}>
      <div className="mx-auto max-w-wide px-6">
        <div className="mb-[46px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            {eyebrow}
          </div>
          <h2 className="mt-3 text-[40px] font-light tracking-[-.2px] max-[600px]:text-[29px]">
            {title ?? (
              <>
                <span className="text-teal">Watch</span>{" "}
                <span className="text-azure">Their {label} Recovery</span>
              </>
            )}
          </h2>
        </div>

        <Carousel step={318} visible={4} gap={18} variant="light" arrowSize={46} arrowInset={10} arrowTop="34%" ariaLabel={ariaLabel ?? `${label} video testimonials`}>
          {videos.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setActive(v)}
              className="group w-[300px] flex-[0_0_300px] cursor-pointer border-0 bg-transparent p-0 text-left"
            >
              <div className="relative overflow-hidden rounded-[14px] bg-azure shadow-card-sm">
                {isInstagram(v) ? (
                  <div
                    className="flex h-[170px] w-[300px] flex-col items-center justify-center gap-2 text-white transition-transform duration-300 group-hover:scale-105"
                    style={{ background: igGradient }}
                  >
                    <InstagramGlyph />
                    <span className="text-[12px] font-bold uppercase tracking-[1.5px]">Instagram</span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumbSrc(v)}
                    alt={v.title}
                    loading="lazy"
                    className="h-[170px] w-[300px] object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/15">
                  <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/95 pl-[3px] text-azure shadow-lg transition-transform duration-200 group-hover:scale-110">
                    <PlayIcon />
                  </span>
                </div>
              </div>
              <div className="mt-3 line-clamp-2 min-h-[42px] text-[14.5px] font-semibold leading-[1.4] text-azure group-hover:text-teal">
                {v.title}
              </div>
            </button>
          ))}
        </Carousel>
      </div>

      {active && <VideoModal video={active} onClose={() => setActive(null)} />}
    </section>
  );
}
