/**
 * Class names shared between the server pages and their client islands.
 *
 * They live in a module of their own, with no "use client" directive, because
 * a plain constant exported from a client module is not a plain constant to a
 * server component: Next replaces it with a client reference, and interpolating
 * that into a className silently writes the stub's source text into the markup
 * instead of the classes. Keeping them here means both halves get the string.
 *
 * ── The palette ────────────────────────────────────────────────────────────
 * The layout is the client's reference; the colours and the band rhythm are
 * ours. Where the reference runs charcoal from the hero to the foot, this runs
 * light — white and `cream` #f7f5f0 alternating — and spends its dark on two
 * bands only, the comparison table and the closing CTA, both `azure-deep`
 * #16303b. Weight used everywhere means nothing anywhere.
 *
 *   orange eyebrow → `teal` #33707e on a light band, `lime` #d2fba4 on a dark
 *   orange button  → `lime` on `ink` text — the site's primary everywhere
 *   orange tick    → `lime` on dark, the lime disc with an azure mark on light
 *   raised card    → white on `cream`, white at 6% on the dark bands
 *
 * Every value is a token already in tailwind.config.ts apart from
 * `azure-deep`, added alongside it.
 */

/** Primary action. Lime on ink, as on every other page of the site. */
export const btnPrimary =
  "press inline-flex cursor-pointer items-center justify-center gap-2 rounded-[11px] border-0 bg-lime px-[26px] py-[14px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover";

// ── The lime closing card ──────────────────────────────────────────────────
// Its two actions. Here rather than in the page because the home page closes
// on the same card; on lime, the site's lime primary would vanish, so the
// fill is azure.

/** Filled pill — the closing card's book button. */
export const pillPrimary =
  "press inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-azure px-7 py-[14px] font-sans text-[16px] font-bold text-white hover:bg-azure-deep";

/** Outline pill with a phone icon — the closing card's call link. */
export const pillOutline =
  "press inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-azure/25 bg-transparent px-6 py-[13px] font-sans text-[16px] font-bold text-azure transition-colors hover:border-azure";

/** Secondary action on a dark band — outline rather than a second fill. */
export const btnGhost =
  "press inline-flex cursor-pointer items-center justify-center gap-2 rounded-[11px] border-[1.5px] border-white/35 bg-transparent px-[26px] py-[14px] font-sans text-[16px] font-bold text-white hover:bg-white/[.08]";

/** Secondary action on the light hero. */
export const btnGhostLight =
  "press inline-flex cursor-pointer items-center justify-center gap-2 rounded-[11px] border-[1.5px] border-teal/45 bg-white px-[26px] py-[14px] font-sans text-[16px] font-bold text-azure hover:border-teal";

/**
 * Section kicker. Lime where the reference had orange. The left padding: the
 * big serif heading under a kicker starts its letters about 2px in from its
 * box (1.5px at the phone size), so a kicker at the box edge read as sitting
 * to the left of it (request of 27 Oct 2026). Every kicker gets the shift.
 */
export const eyebrow =
  "pl-[2px] max-[900px]:pl-[1.5px] font-sans text-[13px] font-bold uppercase tracking-[2.2px] text-lime";

/** Section kicker on the light hero. */
export const eyebrowLight =
  "pl-[2px] max-[900px]:pl-[1.5px] font-sans text-[13px] font-bold uppercase tracking-[2.2px] text-teal";

/** Section heading. Fraunces, matching the reference's serif display. */
export const h2 =
  "mt-[10px] font-display text-[40px] font-light leading-[1.15] tracking-[-.4px] text-white max-[900px]:text-[34px] max-[600px]:text-[28px]";

/** Body copy on a dark band. */
export const bodyDark = "text-[16px] leading-[1.7] text-[#c9d8dc]";

/** Muted copy on a dark band — card body, step text, captions. */
export const mutedDark = "text-[#9fb4bb]";

/** A raised surface sitting on a dark band. */
export const card = "rounded-[16px] border border-white/[.12] bg-white/[.06]";

// ── Light bands ────────────────────────────────────────────────────────────
// The reference runs dark from the hero to the foot. The layout here is
// theirs, but the bands alternate: light, dark, light, dark, all the way down.
// Every section below therefore exists in two tones, and the `tone` prop on
// the tab panels and the FAQ picks between them.

/** Section heading on a light band. */
export const h2Light =
  "mt-[10px] font-display text-[40px] font-light leading-[1.15] tracking-[-.4px] text-azure max-[900px]:text-[34px] max-[600px]:text-[28px]";

/** Body copy on a light band. */
export const bodyLight = "text-[16px] leading-[1.7] text-body";

/** Muted copy on a light band — card body, step text, captions. */
export const mutedLight = "text-muted";

/**
 * Copy on a light card that is there to be read, not skimmed: azure, 9.3:1 on
 * `cream` and 10.1:1 on white. `text-muted` is 4.8:1 on cream, and at 14px the
 * client reported the condition cards as unreadable.
 */
export const copyLight = "text-azure";

/** A raised surface sitting on a light band. */
export const cardLight = "rounded-[16px] border border-card-border bg-white shadow-card-sm";

// ── Rhythm ─────────────────────────────────────────────────────────────────
// One vertical rhythm for every full band, equal top and bottom: 56px on
// desktop, 40px on a phone. The old 68/46 left two stacked bands 136px apart,
// which read as the page running out rather than moving on.

/** Top and bottom padding of a full section band. */
export const sectionPad = "py-14 max-[600px]:py-10";

/** Space between a section's heading block and its content. */
export const headGap = "mt-10 max-[600px]:mt-8";

// ── Forms and the inner-page headings ─────────────────────────────────────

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
export const eyebrowCls = "pl-[2px] max-[900px]:pl-[1.5px] font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal";

/** Section heading on a light band. */
export const h2Cls = "mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]";
