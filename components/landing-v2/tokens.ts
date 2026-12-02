/**
 * Class names shared between the server page and its client islands.
 *
 * They live in a module with no "use client" directive for the same reason
 * components/redesign/styles.ts does: a constant exported from a client module
 * is replaced by a client reference in a server component, and interpolating
 * that into a className writes the stub's source text into the markup.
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

/** Section kicker. Lime where the reference had orange. */
export const eyebrow =
  "font-sans text-[13px] font-bold uppercase tracking-[2.2px] text-lime";

/** Section kicker on the light hero. */
export const eyebrowLight =
  "font-sans text-[13px] font-bold uppercase tracking-[2.2px] text-teal";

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
