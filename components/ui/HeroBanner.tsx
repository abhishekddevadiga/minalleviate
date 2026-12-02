import type { ReactNode } from "react";

/**
 * The photographic hero backdrop, shared by the condition, location and clinic
 * pages so all three read as one family. Extracted from ConditionPage, where it
 * was the only implementation.
 *
 * `next/image` can't art-direct across breakpoints (one <img>, one src), but
 * <picture> can — and pointing its <source> at /_next/image keeps AVIF/WebP
 * negotiation and per-width resizing, while the browser still downloads exactly
 * one file. Widths must be in `deviceSizes` and the quality must be listed in
 * `images.qualities` in next.config.mjs.
 */
const HERO_WIDTHS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
export const HERO_MOBILE_MAX = 900; // px; matches the max-[900px] hero utilities

/**
 * The optimizer endpoint, WITH a trailing slash.
 *
 * next.config.mjs sets `trailingSlash: true`, so `/_next/image?…` is answered
 * with a 308 to `/_next/image/?…`. A redirected image subresource is not merely
 * slower here — the redirect is issued against the canonical origin, so on any
 * host that isn't the canonical one it fails outright
 * (`net::ERR_SSL_PROTOCOL_ERROR` locally), and the hero photo silently never
 * decodes. Every `next/image` on the site already emits the slashed form; this
 * component builds its URLs by hand for <picture> art direction and has to
 * match it.
 */
const OPTIMIZER = "/_next/image/";

const srcSet = (src: string) =>
  HERO_WIDTHS.map(
    (w) => `${OPTIMIZER}?url=${encodeURIComponent(src)}&w=${w}&q=50 ${w}w`,
  ).join(", ");
const src = (s: string, w: number) =>
  `${OPTIMIZER}?url=${encodeURIComponent(s)}&w=${w}&q=50`;

/**
 * Scrim over the photo. Neutral (not teal) so it darkens without tinting.
 *
 * The copy column runs to roughly 50% of the viewport, so the scrim has to stay
 * dark that far. Sampling the scrimmed photo behind the copy gives a worst-case
 * background luminance of 0.035, i.e. 12.3:1 against white — comfortably past
 * the 4.5 that body-size text needs.
 */
export const heroScrim =
  "linear-gradient(100deg, rgba(9,20,26,.94) 0%, rgba(9,20,26,.93) 34%, rgba(9,20,26,.88) 50%, rgba(9,20,26,.62) 62%, rgba(9,20,26,.18) 78%, rgba(9,20,26,0) 92%)";

/**
 * The backdrop layer: art-directed photo + scrim. Drop it as the first child of
 * a `relative overflow-hidden bg-azure` section, with the content in a sibling
 * `relative` div.
 *
 * `mobileCapPx` caps the photo's height on phones — a 2.4:1 banner in a tall
 * portrait box gets cropped to roughly a tenth of its width, i.e. one giant soft
 * face. Below the cap the section's own azure takes over, with a gradient
 * hiding the seam.
 */
export default function HeroBanner({
  desktop,
  mobile,
  mobileCapPx = 560,
  priority = true,
}: {
  desktop: string;
  /** Portrait crop for phones. Falls back to the desktop banner. */
  mobile?: string;
  mobileCapPx?: number;
  priority?: boolean;
}) {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-full"
        style={{ ["--hero-cap" as string]: `${mobileCapPx}px` }}
      >
        <div className="absolute inset-0 max-[900px]:h-[var(--hero-cap)]">
          {/* LCP element. Quality 50 throughout: it sits under a heavy scrim, so
              the fidelity is invisible while the bytes are on the critical path.
              `sizes` stays 100vw — a fixed px value gets multiplied by DPR,
              which on a 3x phone would select a LARGER variant. */}
          <picture>
            {mobile && (
              <source
                media={`(max-width: ${HERO_MOBILE_MAX}px)`}
                srcSet={srcSet(mobile)}
                sizes="100vw"
              />
            )}
            <img
              src={src(desktop, 1920)}
              srcSet={srcSet(desktop)}
              sizes="100vw"
              alt=""
              aria-hidden
              {...(priority ? { fetchPriority: "high" as const } : {})}
              decoding="async"
              className="absolute inset-0 h-full w-full select-none object-cover object-center"
            />
          </picture>
          {/* Feather the cut-off into the section background on phones only. */}
          <div
            className="absolute inset-x-0 bottom-0 hidden h-32 max-[900px]:block"
            style={{ background: "linear-gradient(to bottom, rgba(35,70,84,0), #234654)" }}
          />
        </div>
      </div>
      <div className="absolute inset-0" style={{ background: heroScrim }} />
    </>
  );
}

/** Render copy with **important words** emphasised in the lime accent. */
export function withHighlights(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-semibold text-lime">{part}</span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/** The lime-tick benefit list under a hero headline. */
export function HeroPoints({ points }: { points: string[] }) {
  if (!points.length) return null;
  return (
    <ul className="mt-5 flex max-w-[560px] flex-col gap-[9px] max-[600px]:mt-4 max-[600px]:gap-[8px]">
      {points.map((pt) => (
        <li
          key={pt}
          className="flex items-start gap-[11px] text-[16.5px] leading-[1.45] text-[#d3e0e2] max-[600px]:text-[14.5px]"
        >
          <svg
            className="mt-[2px] shrink-0 text-lime"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{withHighlights(pt)}</span>
        </li>
      ))}
    </ul>
  );
}
