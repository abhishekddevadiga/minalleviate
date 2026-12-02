// Inline Feather-style SVG icons lifted from the design handoff.
import type { CSSProperties } from "react";

type IconProps = {
  size?: number;
  className?: string;
  style?: CSSProperties;
};

const stroke = (
  size: number,
  width: number,
  extra: Partial<React.SVGProps<SVGSVGElement>> = {}
) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor" as const,
  strokeWidth: width,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  // Decoration: every icon sits next to text or inside a labelled control
  // (a11y audit F4).
  "aria-hidden": true as const,
  ...extra,
});

export function PhoneIcon({ size = 14, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2)} className={className} style={style}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function PinIcon({ size = 14, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2)} className={className} style={style}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function WhatsAppIcon({ size = 15, className, style }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="#25D366"
      aria-hidden
      className={className}
      style={style}
    >
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.2-2.8c-.2-.4.2-.4.6-1.2.1-.2 0-.3 0-.5s-.5-1.3-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.9.9-.9 2.2-.6 3.4.9 2.6 3.2 4.5 5.8 5 .9.1 1.7.1 2.3-.3.4-.2.9-.8 1-1.3.1-.5.1-.9.1-1-.1-.1-.3-.1-.5-.2z" />
    </svg>
  );
}

export function CheckIcon({ size = 17, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2.2)} className={className} style={style}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ArrowUpRight({ size = 24, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2.4)} className={className} style={style}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function HeartIcon({ size = 22, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2)} className={className} style={style}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export function ChevronLeft({ size = 20, strokeWidth = 2.2, className, style }: IconProps & { strokeWidth?: number }) {
  return (
    <svg {...stroke(size, strokeWidth)} className={className} style={style}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

export function ChevronRight({ size = 20, strokeWidth = 2.2, className, style }: IconProps & { strokeWidth?: number }) {
  return (
    <svg {...stroke(size, strokeWidth)} className={className} style={style}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export function PlayIcon({ size = 26, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#fff" className={className} style={style} aria-hidden>
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}

export function MenuIcon({ size = 28, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 2.2)} className={className} style={style}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function StarIcon({ size = 18, color = "#d2fba4", style }: IconProps & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={style} aria-hidden>
      <path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" />
    </svg>
  );
}

export function PersonIcon({ size = 26, color = "#234654", style }: IconProps & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} style={style} aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
    </svg>
  );
}

export function LongArrowRight({ size = 18, className, style }: IconProps) {
  return (
    <svg {...stroke(size, 1.8)} className={className} style={style}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Renders an icon from a raw inner-SVG path string (used for data-driven icons).
 */
export function PathIcon({
  path,
  size = 24,
  strokeWidth = 1.9,
  className,
  style,
}: {
  path: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      {...stroke(size, strokeWidth)}
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}

/**
 * Body-silhouette icon for the "Where does it hurt?" grid. A pulsing dot/ring
 * marks the affected region.
 *
 * The marker is the clay alert colour, not the body's azure. It is the one
 * thing on the card a visitor is actually scanning for — "is this my pain?" —
 * and in teal it sat at the same weight as the limb it overlapped, so the
 * knee dot and the knee read as one blob. Clay is the same token the emergency
 * red flags use, so it stays inside the palette rather than introducing a
 * pure red.
 *
 * The marker also carries a background-coloured halo. Without it the dot
 * touches the limb underneath and the two merge; the halo cuts a clean gap so
 * the marker reads as a marker at any size.
 */
const PAIN = "#b0472f"; // tailwind.config.ts -> colors.alert

export function BodyIcon({
  dot,
  ring = false,
  size = 46,
  /** Colour of the gap punched around the marker — match the card's disc. */
  haloColor = "#e6fdcd",
}: {
  dot: { x: number; y: number };
  ring?: boolean;
  size?: number;
  haloColor?: string;
}) {
  const body =
    '<circle cx="12" cy="3.6" r="2"/><path d="M12 5.6V13"/><path d="M12 7.6 7.6 10.6M12 7.6 16.4 10.6"/><path d="M12 13 8.6 20M12 13 15.5 20"/>';
  const ringMarkup = ring
    ? `<circle cx="12" cy="11.5" r="9.4" stroke="${PAIN}" stroke-opacity=".45" stroke-dasharray="2.5 2.5"/>`
    : "";
  // The marker has to stay smaller than the head (r=2), or it stops reading as
  // a point on a body: at r=2.5 the headache dot swallowed the head outright
  // and the figure looked red-headed rather than in pain.
  const dotMarkup =
    `<circle cx="${dot.x}" cy="${dot.y}" r="2.9" fill="${haloColor}" stroke="none"/>` +
    `<circle class="apc-pulse-dot" cx="${dot.x}" cy="${dot.y}" r="1.9" fill="${PAIN}" stroke="none"/>` +
    `<circle class="apc-pulse-ring" cx="${dot.x}" cy="${dot.y}" r="3.9" stroke="${PAIN}" stroke-opacity=".5" fill="none" stroke-width="1.1"/>`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#234654"
      // Scaled up from 32px, the old 1.5 stroke went spindly. 1.7 keeps the
      // figure's weight in step with the larger disc.
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ overflow: "visible" }}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: ringMarkup + body + dotMarkup }}
    />
  );
}

/* ── Social marks ───────────────────────────────────────────────────────────
   Brand glyphs for the footer row. Single paths on currentColor so they take
   the footer's muted grey and brighten on hover with the links beside them. */

export function YouTubeIcon({ size = 18, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M23.5 6.9a3 3 0 0 0-2.1-2.1C19.5 4.3 12 4.3 12 4.3s-7.5 0-9.4.5A3 3 0 0 0 .5 6.9C0 8.8 0 12 0 12s0 3.2.5 5.1a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.1.5-5.1s0-3.2-.5-5.1ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
    </svg>
  );
}

export function InstagramIcon({ size = 18, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} style={style} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ size = 18, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33v7.03C18.34 21.21 22 17.06 22 12.06Z" />
    </svg>
  );
}

export function LinkedInIcon({ size = 18, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function XIcon({ size = 18, className, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden>
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.22-6.82-5.96 6.82H1.67l7.73-8.84L1.25 2.25h6.82l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.01 4.13H5.04l12.04 15.64Z" />
    </svg>
  );
}
