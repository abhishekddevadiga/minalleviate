"use client";

import { useState } from "react";

/**
 * Click-to-play award video with a lightbox, extracted so the /awards page can
 * show the same media the home strip does. Awards carrying a `youtube` id have
 * no `img`, so before this the /awards card rendered an empty media box.
 *
 * The poster is YouTube's own thumbnail and the iframe is only mounted once the
 * lightbox opens, so nothing from YouTube loads on first paint.
 */
export default function AwardVideo({
  youtube,
  title,
}: {
  youtube: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Play: ${title}`}
        className="group relative block aspect-[16/9] w-full cursor-pointer border-0 bg-azure p-0"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://img.youtube.com/vi/${youtube}/hqdefault.jpg`}
          alt={`${title} - Alleviate Pain Clinic`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/15">
          <span className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-white/95 pl-[3px] text-azure shadow-lg transition-transform duration-200 group-hover:scale-110">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-5 py-8 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <div className="relative w-full max-w-[900px]" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close video"
              className="absolute -right-2 -top-11 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white transition-colors hover:bg-white/30"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <div className="relative w-full overflow-hidden rounded-[14px] bg-black pt-[56.25%] shadow-hero">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
