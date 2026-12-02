/*
 * The design tokens of the home page's patient band (components/home/
 * Testimonials.tsx and PatientVideos.tsx).
 *
 * WHY a subset: the band comes from the concept E home page on the
 * restructure branch, and main's home page is still the old design. Only the
 * tokens the band reads are here, with the same values, so the band looks
 * the same on both. They are Tailwind class strings, used only by the band:
 * no global CSS, so nothing else on main changes.
 *
 * Colour: the site's fixed palette (tailwind.config), plus two tints that
 * concept E mixes from it:
 * - deep #16303b: the panel. deep-2 #1d3c49: a tile on the panel.
 * - dim #a9c0c6: secondary text on the panel (mint at about 75%), 7.6:1.
 * Type: Satoshi (the site's sans) only. Weights 400, 500 and 700.
 */

/** The content frame: the site header's own column (1152 wide at 1440). */
export const frame = "mx-auto w-full max-w-[1200px] px-6 max-[900px]:px-5";

/** A dark panel: inset 12px from the page edge, radius 32. */
export const panelDark =
  "mx-3 rounded-[32px] bg-[#16303b] text-[#e3eeea] max-[900px]:mx-2 max-[900px]:rounded-[24px]";

/** Vertical rhythm of a section: 64 on a phone, 126 at 1440, 144 at most. */
export const sectionY = "py-[clamp(64px,calc(6vw_+_40px),144px)]";

/** The gap from a section head to its content: 28 on a phone, 54 at 1440. */
export const headGap = "mt-[clamp(28px,calc(2.5vw_+_18px),56px)]";

/** Type scale. Each clamp is worked out for 360 to 2560 wide. */
export const type = {
  /** Section headline: 30 on a phone, 54 at 1440, 60 at most. Weight 500:
   *  app/globals.css sets every h2 to 500 with !important. font-sans beats
   *  the global h2 Fraunces rule (a class outranks an element selector). */
  h2: "font-sans font-medium text-[clamp(30px,calc(2.2vw_+_22px),60px)] leading-[1.04] tracking-[-.035em] text-balance",
  /** The lead line under a headline, at most 34rem wide. */
  lead: "max-w-[34rem] font-sans text-[clamp(16px,calc(.35vw_+_14.6px),20px)] leading-[1.5] tracking-[-.005em]",
} as const;
