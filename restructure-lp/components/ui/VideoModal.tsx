"use client";

import type { VideoTestimonial } from "@/restructure-lp/data/conditionPages";
import { useModalDialog } from "@/restructure-lp/components/ui/useModalDialog";

/**
 * The shared video-playback pieces: the lightbox itself plus the bits any
 * thumbnail needs to render.
 *
 * Extracted from ConditionVideos when the branch sidebar grew its own compact
 * video rail. Both surfaces play the same clips, so the embed URLs, the
 * Instagram handling and the modal markup live here rather than being copied —
 * a second copy would have drifted the first time a platform changed.
 */

export function PlayIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

export function InstagramGlyph({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export const igGradient = "linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)";

export const isInstagram = (v: VideoTestimonial) => v.platform === "instagram";

/** Instagram posts embed without their script via the /embed path. */
export const embedSrc = (v: VideoTestimonial) =>
  isInstagram(v)
    ? `https://www.instagram.com/${v.ig ?? "reel"}/${v.id}/embed`
    : `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`;

/** YouTube's poster frame. */
export const thumbSrc = (v: VideoTestimonial) => `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`;

/**
 * Lightbox player. Plays on-site rather than sending the visitor to YouTube.
 * useModalDialog holds the focus in it and locks body scroll while it is open,
 * so the page behind doesn't drift.
 */
export default function VideoModal({
  video,
  onClose,
}: {
  video: VideoTestimonial;
  onClose: () => void;
}) {
  // Mounted only while it plays, so it is open for as long as it exists.
  const dialog = useModalDialog<HTMLDivElement>(true, onClose);

  return (
    <div
      ref={dialog}
      tabIndex={-1}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 px-5 py-8 outline-none backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div
        className={`relative w-full ${isInstagram(video) ? "max-w-[400px]" : "max-w-[900px]"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -right-2 -top-11 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white transition-colors hover:bg-white/30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        {isInstagram(video) ? (
          <div className="overflow-hidden rounded-[14px] bg-white shadow-hero">
            <iframe
              className="h-[70vh] max-h-[720px] w-full"
              src={embedSrc(video)}
              title={video.title}
              scrolling="no"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="relative w-full overflow-hidden rounded-[14px] bg-black pt-[56.25%] shadow-hero">
            <iframe
              className="absolute inset-0 h-full w-full"
              src={embedSrc(video)}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        )}
        <p className="mt-3 text-center text-[15px] font-semibold text-white">{video.title}</p>
      </div>
    </div>
  );
}
