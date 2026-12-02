/**
 * Class names shared between the server and client halves of these pages.
 *
 * They live in a module of their own, with no "use client" directive, because
 * a plain constant exported from a client module is not a plain constant to a
 * server component: Next replaces it with a client reference, and interpolating
 * that into a className silently writes the stub's source text into the markup
 * instead of the classes. Keeping them here means both halves get the string.
 */

/** The lime primary button, as used across the site's condition pages. */
export const bookBtn =
  "press inline-flex cursor-pointer items-center justify-center rounded-[11px] border-0 bg-lime px-8 py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover disabled:opacity-60";

/**
 * The dial-code select inside a phone field, in every form of the site.
 *
 * 16px, like every field: below that, iOS Safari zooms the page in when the
 * select takes focus. The width is the widest label ("OM +968", about 70px at
 * 16px) plus the padding, with the chevron drawn in the 16px on the right.
 * Measure before you make it narrower, or the longest codes are cut.
 */
export const DIAL_SELECT_CLS =
  "w-[100px] appearance-none border-0 bg-white py-3 pl-[9px] pr-[16px] text-[16px] text-ink outline-none";

/** Section kicker over a heading on a light band. */
export const eyebrowCls = "font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal";

/** Section heading on a light band. */
export const h2Cls = "mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]";
