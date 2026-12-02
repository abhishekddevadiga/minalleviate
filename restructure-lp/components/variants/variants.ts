/**
 * The design variants of the -v2 landing pages, for the team and the client to
 * compare live (LP-VARIANTS-PLAN.md, 27 Oct 2026, and its "Round 2").
 *
 * One entry for each key the switcher shows, in the order of the page. The
 * FIRST option of each key is its default: `current`, the design that is live
 * today, or `auto` for motion. A missing or unknown value in the URL falls
 * back to it. The label is what the switcher prints; keep it short, a phone
 * row holds four.
 *
 * `motion` is not a section. It is the auto-advance of every carousel, on by
 * default since round 2 ("auto scroll should be there for everything");
 * `motion=off` stills them for a review. "Your first visit" never runs on a
 * timer whatever it says: the client called that "like a GIF" on a phone.
 *
 * Which pages honour the choice is `COMPARE_PAGES` in restructure-lp/pages.ts,
 * not here: this file is in the client bundle, and the page records are not.
 */
export const VARIANTS = {
  doctors: { label: "Doctors", options: { current: "Current", carousel3d: "3D carousel", faces: "Faces", stack: "Stack", reel: "Turning reel", stage: "Centre stage", grid: "Big grid" } },
  conditions: { label: "Conditions", options: { current: "Current", carousel3d: "3D carousel", chips: "Chips" } },
  treatments: { label: "Treatments", options: { current: "Current", carousel3d: "3D carousel", chips: "Chips" } },
  consult: { label: "Consultation", options: { current: "Current", fixed: "Whole photos" } },
  clinics: { label: "Clinics", options: { current: "Current", swipe: "Swipe" } },
  diagnosis: { label: "First visit", options: { current: "Current", pinned: "Pinned" } },
  compare: { label: "Surgery table", options: { current: "Current", short: "Short" } },
  warnings: { label: "Warning signs", options: { current: "Current", grid: "Grid" } },
  motion: { label: "Motion", options: { auto: "Auto", off: "Off" } },
} as const;

export type VariantKey = keyof typeof VARIANTS;
/** The page sections; `motion` is a setting, not a section. */
export type SectionKey = Exclude<VariantKey, "motion">;
export type VariantId<K extends VariantKey> = keyof (typeof VARIANTS)[K]["options"] & string;
export type VariantChoice = { [K in VariantKey]: VariantId<K> };

export const VARIANT_KEYS = Object.keys(VARIANTS) as VariantKey[];

/** Every key at its first option: what every page shows, and what a compare page shows first. */
export const DEFAULT_CHOICE = Object.fromEntries(
  VARIANT_KEYS.map((k) => [k, Object.keys(VARIANTS[k].options)[0]]),
) as VariantChoice;

/**
 * What the -v2 pages show, picked by the user on 28 Oct 2026 (the doctors
 * moved from the turning reel to "Centre stage" the same day). The switcher is
 * gone from the pages, but every variant stays in the code, and a query
 * (`?doctors=faces`) still picks one for a review. Pages with no provider
 * (the hubs) keep DEFAULT_CHOICE.
 */
export const LIVE_CHOICE: VariantChoice = { ...DEFAULT_CHOICE, doctors: "stage", diagnosis: "pinned", clinics: "swipe" };

/** The choice a query string asks for. A missing or unknown value is the page's start choice. */
export function parseChoice(search: string, start: VariantChoice = LIVE_CHOICE): VariantChoice {
  const q = new URLSearchParams(search);
  const out = { ...start } as Record<VariantKey, string>;
  for (const k of VARIANT_KEYS) {
    const v = q.get(k);
    if (v && Object.keys(VARIANTS[k].options).includes(v)) out[k] = v;
  }
  return out as VariantChoice;
}
