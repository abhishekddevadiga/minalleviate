import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties, ElementType } from "react";
import nabhEmblem from "@/public/images/nabh-logo-E59469F2F9-seeklogo.com_.png";

import { whatsappHref } from "@/data/conversion";
import type { LandingV2Record, V2Chip, V2Stat } from "@/data/landingV2/record";

import BookingModal from "@/components/ui/BookingModal";
import LaneLink from "@/components/ui/LaneLink";
import { Photo } from "@/components/ui/Photo";
import { ArrowUpRight, PathIcon, WhatsAppIcon, CheckIcon } from "@/components/icons";
import Awards from "@/components/home/Awards";
// The two bands a hub page shares with its inner pages.
import ConsultOffer from "@/components/condition/ConsultOffer";
import { RedesignChecklist } from "@/components/redesign/RedesignSections";
import { bookBtn } from "@/components/redesign/styles";
// The two bands the home page shares with this template.
import FaqBand from "@/components/v2/FaqBand";
import ClosingCta from "@/components/v2/ClosingCta";

import LpTestimonials from "@/components/landing-v2/LpTestimonials";
import type { PageReview } from "@/lib/pageReviews";
import type { VideoTestimonial } from "@/data/conditionPages";
import ClinicRatings, { CLINIC_RATINGS_ID } from "./ClinicRatings";
import GoogleG from "./GoogleG";
import CallbackBar from "./CallbackBar";
import ScrollBookingPopup from "./ScrollBookingPopup";
import DiagnosisPath from "./DiagnosisPath";
import { RevealRows } from "./Motion";
import {
  btnGhostLight,
  btnPrimary,
  bodyDark,
  bodyLight,
  card,
  copyLight,
  eyebrow,
  eyebrowLight,
  h2,
  h2Light,
  headGap,
  mutedLight,
  sectionPad,
} from "./tokens";

/**
 * HOW TO ADD A CONDITION
 *
 * This file is the v2 design the client approved on /lp-shoulder-v2/, as a
 * template. A new page is one data record and one route file. Do not edit
 * this file to add a page.
 *
 * 1. Write the record: data/landingV2/<condition>.ts, exporting a
 *    `LandingV2Record` (the type, with a note on every field, is in
 *    data/landingV2/record.ts). Copy data/landingV2/shoulder.ts and change it.
 *      Required: `lanes` (use `conditionLanes[slug]` from data/conversion.ts,
 *                which sets the tracking `page`), `concernDefault`, and
 *                `hero` — eyebrow, h1Lead, h1Accent, sub, photo, chips,
 *                stats (`standardHeroStats()` gives the usual two).
 *      Optional: every other band. Leave the field out and the band is not
 *                drawn. Lists can be any length.
 *    Read shared copy from data/conditionPages.ts where the canonical page
 *    already says it, as shoulder.ts does, so the two cannot drift apart.
 *    A condition with a canonical page and no client copy of its own does not
 *    need a hand-written record: `buildLandingV2` in data/landingV2/build.ts
 *    makes one from that page's copy, and the ten /lp/{condition}/ pages are
 *    built that way. An ad landing page's record must also pass `adSafe`
 *    (data/landingV2/adSafe.ts), which the builder runs.
 *
 * 2. Put the images in public/images/ and give the record their paths:
 *      hero-<condition>-v2-desktop.jpg   about 1.17:1, subject on the right
 *      hero-<condition>-v2-phone.jpg     portrait, subject fills the frame
 *      cond-v2-<name>.webp               one per condition card, about 2:1
 *      pillar-<name>.jpg                 one per treatment card, square 800px
 *
 * 3. Wire the route. An ad landing page is app/lp-<condition>-v2/page.tsx:
 *      <LandingV2Lp record={kneeV2} />
 *      <GoogleAdsTag />
 *    with `robots: { index: false, follow: false }` in its metadata. Copy
 *    app/lp-shoulder-v2/page.tsx. A condition hub page, /{condition}/, is
 *    <LandingV2Hub record={…} /> instead: the same body between
 *    the sitewide Header and Footer. Its record comes from `buildHubV2`
 *    (`hubRecords` in data/landingV2/index.ts), which sets `hub: true` and
 *    `faqJsonLd: true` and adds the bands only a hub has: the symptom tick
 *    list, the first consultation, the anatomy explainer, the links to the
 *    inner pages and the treatment pages, and the related reading.
 *
 * ── The design ─────────────────────────────────────────────────────────────
 * This follows the client's reference screens as closely as the content allows
 * — section order and section composition are theirs, down to the floating
 * cards on the hero photo.
 *
 * Two things are ours. The colours: their orange reads as lime, their teal
 * accents as teal. And the band rhythm: the reference runs dark from the hero
 * to the foot, where this runs light — white and cream alternating — with
 * one dark band, the comparison table, so that weight means something where
 * it is used. The last three bands (stories, FAQ, the lime closing card) follow
 * the client's later mock-ups and all sit on cream. See ./tokens.ts.
 *
 * Order, fixed: hero → why us → (hub: symptoms → first consultation →
 * anatomy) → callback form → treatments → conditions → diagnosis →
 * comparison → red flags → doctors → awards → clinic ratings → FAQs →
 * closing card → (hub: related reading).
 *
 * No patient voices anywhere in it: no reviews, no patient videos, no patient
 * quote on the hero, no count of patients treated. See the note on
 * `LandingV2Record` in data/landingV2/record.ts.
 *
 * What a record supplies is the content: every word that names the condition,
 * every list, every photograph. What stays here is the layout and the lines
 * that are the clinic's own on every page — the comparison table's headings,
 * "Our doctors", the warning band's call to book.
 */

/**
 * The hero draws its photograph twice, one for each layout, and CSS shows
 * one. Both are the same file at different widths. With `priority` on both,
 * every visitor downloaded both widths and drew one.
 *
 * So neither has `priority`. Each gets a preload that names the widths its
 * layout is shown at, and the browser fetches only the one that matches. The
 * photographs themselves load lazily, which a browser never does for an image
 * inside a hidden block, and the one in view is served from its preload.
 * The 900px here is the hero's own breakpoint, in its class names below.
 */
const HERO_PHONE_SIZES = "calc(100vw - 32px)";
const HERO_DESKTOP_SIZES = "560px";
function HeroPreload({ src, sizes, media }: { src: string; sizes: string; media: string }) {
  // The same srcset and sizes the <Photo> gets, so the preload fetches the
  // very file the photograph then asks for.
  const { props } = getImageProps({ src, alt: "", fill: true, sizes });
  return (
    <link rel="preload" as="image" imageSrcSet={props.srcSet} imageSizes={props.sizes} media={media} fetchPriority="high" />
  );
}

/** A list band is drawn only when its list has something in it. */
function has<T>(list?: T[]): list is T[] {
  return !!list && list.length > 0;
}

/**
 * A grid whose column count follows the length of a record's list, where a
 * fixed `grid-cols-4` would leave a hole or wrap an orphan. Tailwind cannot
 * build a class from a number at run time, so the count goes in through a
 * custom property and one static class reads it. The `max-[…]` column classes
 * beside it still win below their breakpoints.
 */
const GRID_COLS_VAR = "grid-cols-[repeat(var(--cols),minmax(0,1fr))]";
const cols = (n: number) => ({ "--cols": n }) as CSSProperties;

/** The most warning cards one desktop row holds before the type gets cramped. */
const WARNING_MAX_COLS = 5;
/**
 * Up to five warnings sit on one row. More than that split into equal rows —
 * eight as 4 + 4, nine as 5 + 4 — so no row is left with one orphan card.
 */
const warningCols = (n: number) => Math.ceil(n / Math.ceil(n / WARNING_MAX_COLS));

/**
 * Text colour of the "Warning signs" label: a shade darker than `alert`
 * (#b0472f). On its pill, clay at 10% over the clay tint, `alert` itself is
 * 4.28:1 and small text needs 4.5:1. This is 4.84:1.
 */
const WARNING_LABEL_TEXT = "text-[#a3412b]";

/**
 * The grey of the comparison table's labels and surgery column. `mutedDark`
 * (#9fb4bb, 6.4:1 on azure-deep) passes for contrast, and the client still
 * found it faint at 14.5px. This is `bodyDark`'s grey, 9.4:1, the one the
 * page's dark-band paragraphs use.
 */
const TABLE_GREY = "text-[#c9d8dc]";

/** The most condition cards one desktop row holds. */
const CONDITION_MAX_COLS = 3;
/**
 * Three condition cards to a row, except four cards, which take one row of
 * four. As 3 + 1 the fourth sat alone under the others. Five or more wrap in
 * threes and the short last row is centred.
 */
const conditionCols = (n: number) => (n === CONDITION_MAX_COLS + 1 ? n : CONDITION_MAX_COLS);

/** The most treatment cards one desktop row holds at full size. */
const TREATMENT_MAX_COLS = 3;
/**
 * Up to two rows of three. More than that go four to a row: seven as 4 + 3,
 * eight as 4 + 4. A hub page lists every treatment by name, and eight at three
 * to a row ran to three rows, most of them an icon on an empty square.
 */
const treatmentCols = (n: number) => (n > TREATMENT_MAX_COLS * 2 ? TREATMENT_MAX_COLS + 1 : TREATMENT_MAX_COLS);

/**
 * The anatomy diagrams are labelled infographics, all ten cut to this size.
 * Drawn whole at their own ratio, never cropped: a crop cuts the labels off.
 * A file of another ratio is still drawn whole (`h-auto`).
 */
const ANATOMY_IMG = { width: 1672, height: 941 };

/**
 * Top padding for the closing card when no FAQ band sits above it. The card
 * has none of its own: the FAQ's bottom padding is normally the gap.
 */
const CLOSING_PAD_TOP = "pt-14 max-[600px]:pt-10";

/**
 * Tracking `location` of the closing card on a hub page: the value the three
 * links of the hub's old last band sent. The reports are built on it.
 */
const HUB_CLOSING_LOCATION = "final_cta";

/**
 * Where the hero cards hang on the desktop photo, and how each one idles.
 *
 * Here and not in the record: the positions belong to this hero's box, and the
 * drift is decoration. A record supplies the words. Cards take the slots in
 * order; a card past the third brings its own `pos`.
 *
 * `drift` staggers the idle float (lp-chip-drift in globals.css): different
 * lengths and offsets so the three never rise together.
 */
const CHIP_SLOTS: { pos: string; drift: CSSProperties }[] = [
  {
    pos: "min-[901px]:-left-8 min-[901px]:top-8",
    drift: { "--drift-tilt": "1.2deg", animationDuration: "4.2s", animationDelay: "0s" } as CSSProperties,
  },
  {
    pos: "min-[901px]:-right-6 min-[901px]:top-[40%]",
    drift: { "--drift-tilt": "-1deg", animationDuration: "4.8s", animationDelay: "-2.3s" } as CSSProperties,
  },
  {
    pos: "min-[901px]:-left-4 min-[901px]:bottom-9",
    drift: { "--drift-tilt": "0.9deg", animationDuration: "3.9s", animationDelay: "-4.1s" } as CSSProperties,
  },
];
const chipSlot = (i: number) => CHIP_SLOTS[i % CHIP_SLOTS.length];


/** Initials for the avatars, as the reference draws the doctors and reviewers. */
const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** The counterpart to CheckIcon, for the surgery column of the comparison. */
function CrossIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/**
 * Highlighter-pen mark on one word of a light heading, as on the condition
 * pages. Lime as *text* is unreadable on white, so on light bands the accent
 * goes behind the word rather than into it.
 *
 * `mark` is a parameter because the red-flag band is not one of those light
 * bands: a lime highlighter on a clay tint is a spring green sitting in the
 * middle of a warning, and it pulled the eye away from the warning.
 */
function highlightWord(text: string, words: string[], mark = "bg-lime text-azure") {
  // Chronic pain's heading says "Specialist" where the rest say "Doctor".
  const word = words.find((w) => text.includes(w));
  if (!word) return text;
  const i = text.indexOf(word);
  return (
    <>
      {text.slice(0, i)}
      <mark className={`rounded-[6px] px-[7px] ${mark}`}>{word}</mark>
      {text.slice(i + word.length)}
    </>
  );
}

/**
 * One of the three proof cards on the desktop photograph. A phone draws the
 * same three as a plain list under its photograph.
 */
function HeroChip({ chip, drift }: { chip: V2Chip; drift: CSSProperties }) {
  return (
    <div
      style={drift}
      className="flex items-center gap-[11px] rounded-[15px] border border-card-border bg-white px-[18px] py-[13px] shadow-card motion-safe:animate-[lp-chip-drift_4.2s_ease-in-out_infinite]"
    >
      <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[11px] bg-mint text-teal">
        <PathIcon path={chip.icon} size={19} strokeWidth={1.9} />
      </span>
      <span className="leading-tight">
        <span className="block font-sans text-[14.5px] font-bold text-azure">{chip.title}</span>
        <span className="block text-[13px] text-muted">{chip.text}</span>
      </span>
    </div>
  );
}

/**
 * The desktop hero's proof strip: the NABH emblem, then the hero's figures,
 * one bordered strip of equal cells. Each cell is the same two lines, a
 * 30px top line (the emblem or the figure) and a label under it, so the
 * three line up on both lines. Before, the NABH tile sat on a row of its own
 * above the figures, and the two rows had no common edge but the left one.
 *
 * components/ui/NabhTile.tsx is the site's version and is built for a dark
 * band, so it is not used on this white hero.
 *
 * No count of patients treated: NMC clause 8.1(iii) bans it, and the client
 * had it removed on 13 Oct 2026.
 */
function ProofRow({ stats, className = "" }: { stats: V2Stat[]; className?: string }) {
  const cell = "flex flex-col px-7 py-[18px]";
  const label = "mt-3 whitespace-nowrap text-[14px] leading-none text-muted";
  return (
    <div
      style={cols(stats.length + 1)}
      className={`inline-grid ${GRID_COLS_VAR} divide-x divide-card-border rounded-[16px] border border-card-border bg-white shadow-card-sm ${className}`}
    >
      <div className={cell}>
        <Image src={nabhEmblem} alt="" aria-hidden sizes="30px" className="h-[30px] w-auto self-start" />
        <span className={label}>NABH Accredited</span>
      </div>
      {stats.map((st) => {
        // The Google rating links to the clinic band, where each clinic's
        // listing is one click away: the figure is checkable at its source.
        const Cell: ElementType = st.google ? "a" : "div";
        return (
          <Cell
            key={st.label}
            href={st.google ? `#${CLINIC_RATINGS_ID}` : undefined}
            className={`${cell} ${st.google ? "group transition-colors hover:bg-mint/40" : ""}`}
          >
            {/* A fixed 30px line, so a figure with a smaller "/5" after it
                is as tall as one without, and the labels share a line. */}
            <span className="flex h-[30px] items-baseline font-sans text-[28px] font-extrabold leading-none text-azure">
              {st.google && <GoogleG size={22} className="mr-2 shrink-0 self-center" />}
              {st.value}
              {st.suffix && <span className="text-[17px] font-bold text-muted">{st.suffix}</span>}
            </span>
            <span className={`${label} ${st.google ? "underline-offset-4 group-hover:text-teal group-hover:underline" : ""}`}>
              {st.label}
            </span>
          </Cell>
        );
      })}
    </div>
  );
}

function SectionHead({
  kicker,
  title,
  intro,
  light = false,
}: {
  kicker: string;
  title: string;
  intro?: string;
  /** Set on the cream/white bands — teal kicker and azure heading. */
  light?: boolean;
}) {
  return (
    <div className="max-w-[760px]">
      <div className={light ? eyebrowLight : eyebrow}>{kicker}</div>
      <h2 className={light ? h2Light : h2}>{title}</h2>
      {intro && <p className={`mt-[18px] ${light ? bodyLight : bodyDark}`}>{intro}</p>}
    </div>
  );
}

/**
 * The page body: `<main>` and every band in it, and nothing around it.
 *
 * No header, no footer, no floating buttons. The caller wraps it in the chrome
 * the page needs — ./LandingV2Lp.tsx for the ad landing pages, the sitewide
 * Header and Footer for a condition hub page.
 */
export default function LandingV2Body({
  record,
  scrollPopup = false,
  reviews,
  videos,
}: {
  record: LandingV2Record;
  /**
   * Ad-safe patient reviews, picked on the server (lib/pageReviews.ts). The
   * band is drawn only when there are some: the two campaign pages with
   * running ads pass none.
   */
  reviews?: PageReview[];
  /** Ad-safe patient clips for the row under the reviews (lpPatientVideos). */
  videos?: VideoTestimonial[];

  /**
   * Open the callback form once when the awards band scrolls into view. Ad
   * landing pages only; it is part of their chrome, not of the content.
   */
  scrollPopup?: boolean;
}) {
  const { lanes, concernDefault, hero, whyUs, callbackPage, treatments } = record;
  const { conditions, diagnosis, comparison, warnings, doctors, awards, faqs, closing } = record;
  const { symptoms, consult, anatomy, reading, hub = false } = record;
  // A hub page's popups report under its tracking key, as its links do and as
  // its old layout did. An ad landing page's popups report the URL path.
  const modalPage = hub ? lanes.page : undefined;

  // The treatment cards show their photographs only when every card has one.
  // A card without one drew a grey tile with an icon in it, beside real
  // photographs. Six conditions have no photograph of their own body part for
  // most of the row, and a photograph of another body part is not an answer.
  // So a row that is short of one photograph is a row of text cards: the same
  // card without the frame, all the same height. One rule for the whole band,
  // not for each row, because the rows change with the screen width and on a
  // phone the band is one rail.
  const treatmentPhotos = !!treatments && treatments.items.every((t) => t.img);
  // The site's own awards band — ceremony photography, played in an on-site modal.
  // A hub page takes the compact band the home page has: one row, a reference.
  const awardsBand = hub ? <Awards compact /> : <Awards mobileRail landingV2 />;

  return (
    <main id="main">
      <HeroPreload src={hero.photo.desktop} sizes={HERO_PHONE_SIZES} media="(max-width: 900px)" />
      <HeroPreload src={hero.photo.desktop} sizes={HERO_DESKTOP_SIZES} media="(min-width: 901px)" />

      {/* ---------- HERO ---------- */}
      {/* Light, as on the reference screens — and the first beat of the
          light/dark alternation the rest of the page keeps up.
          No `reveal-section`: the section already in view would only have its
          LCP paint delayed until the bundle boots. */}
      <section className="relative overflow-hidden bg-white">
        {/* ONE <h1> for both layouts, so a crawler reads one heading. Below
            901px the grid and the copy column become `display: contents`:
            the phone photograph, the headline, then the phone block. The rest
            of the column and the photo column are the desktop's alone. */}
        <div className="relative mx-auto grid max-w-content grid-cols-[1.05fr_1fr] items-stretch gap-[56px] px-6 py-[72px] max-[900px]:contents">
          <div data-stagger className="max-[900px]:contents">
            {/* --- PHONE: the photograph --- */}
            {/* First, as it was: the creative opened on the photograph. What
                changed is that nothing lies on it now. The headline sat over
                its top left on a white wash that kept the type readable, and
                three cards sat over its foot. The client read the wash as a
                haze over the top of the picture, and the band as cluttered.
                With the type below the photograph, the wash has no job left.

                4:3, not taller: the figures strip has to reach the first
                screen of a 390x844 phone under the headline and the buttons,
                and at 6:5 the 30px more of picture pushed it out.

                The desktop file, not the phone one: its frame is close to
                this box. The phone files run from 3:4 to 4:3, and in this box
                a portrait one lost its head or its feet. The cap is for
                tablets, where 4:3 of the full width is most of the screen. */}
            <div className="px-4 pt-4 min-[901px]:hidden">
              <Photo
                src={hero.photo.desktop}
                alt={hero.photo.alt}
                className="aspect-[4/3] max-h-[460px] w-full rounded-[18px]"
                imgClassName={`${hero.photo.desktopClass ?? ""} saturate-[1.12] contrast-[1.04]`}
                sizes={HERO_PHONE_SIZES}
              />
            </div>

            <div className="max-[900px]:px-6 max-[900px]:pt-6">
            <div className={eyebrowLight}>{hero.eyebrow}</div>

            {/* Two blocks, not a wrap: the creatives break the hook and the
                promise onto their own lines, and left to wrap naturally the
                break lands mid-clause at some widths and not others. */}
            {/* Bold, not the light weight the rest of the page's headings
                take. The creatives set this one heavy, and at 300 the two
                colours were doing all the work of telling the hook from the
                promise — at 700 the weight carries it and the teal reads as
                emphasis rather than as the only difference. */}
            {/* The space between the two lines is for whoever reads the text
                and not the layout: without it the heading's text was
                "Knee PainTreatment in Bangalore". */}
            <h1 className="mt-4 font-display text-[46px] font-bold leading-[1.1] tracking-[-.8px] text-azure max-[900px]:mt-3 max-[900px]:text-[29px] max-[900px]:leading-[1.12] max-[900px]:tracking-[-.7px]">
              <span className="block text-balance">{hero.h1Lead}</span>{" "}
              <span className="block text-teal">{hero.h1Accent}</span>
            </h1>
            </div>

            {/* --- PHONE: under the headline --- */}
            {/* The buttons, then the figures, then the three points. The
                headline, the book button and the figures all sit in the
                first screen, under the photograph. */}
            <div className="min-[901px]:hidden">
              {/* One row, so the figures below reach the first screen. Short
                  labels make the two fit at 360px: the bottom bar names the
                  lane "WhatsApp" too. */}
              <div className="flex gap-[10px] px-6 pt-5">
                <BookingModal
                  concernDefault={concernDefault}
                  location="hero"
                  page={modalPage}
                  className={`${btnPrimary} min-w-0 flex-1 whitespace-nowrap max-[900px]:px-3 max-[900px]:text-[15px]`}
                >
                  Book Consultation
                </BookingModal>
                <LaneLink
                  lane="whatsapp"
                  href={whatsappHref(lanes.waMessage)}
                  location="hero"
                  page={lanes.page}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btnGhostLight} shrink-0 max-[900px]:px-4 max-[900px]:text-[15px]`}
                >
                  <WhatsAppIcon size={17} />
                  WhatsApp
                </LaneLink>
              </div>

              {/* The figures. White at the client's request, where the strip
                  was `azure-deep`. Hairlines above and below keep it a band.
                  The figures are in the first screen of a 390x844 phone on
                  every page, with the bottom bar held back until the first
                  scroll (`afterScroll` on MobileCTABar). The NABH tile takes
                  the third cell, where the review count was. */}
              <div className="mt-6 border-y border-card-border bg-white px-5 py-4">
                <div
                  style={cols(hero.stats.length + 1)}
                  className={`grid ${GRID_COLS_VAR} items-center divide-x divide-card-border text-center`}
                >
                  {hero.stats.map((st) => {
                    const Cell: ElementType = st.google ? "a" : "div";
                    return (
                      <Cell key={st.label} href={st.google ? `#${CLINIC_RATINGS_ID}` : undefined} className="block px-1">
                        <span className="flex justify-center text-teal">
                          {st.google ? <GoogleG size={22} /> : <PathIcon path={st.icon} size={22} strokeWidth={1.8} />}
                        </span>
                        <div className="mt-2 font-sans text-[21px] font-extrabold leading-none text-azure">
                          {st.value}
                          {st.suffix && <span className="text-[14px] font-bold text-muted">{st.suffix}</span>}
                        </div>
                        <div
                          className={`mt-[5px] text-[12.5px] leading-[1.3] text-muted ${st.google ? "underline decoration-card-border underline-offset-[3px]" : ""}`}
                        >
                          {st.label}
                        </div>
                      </Cell>
                    );
                  })}
                  <div className="flex flex-col items-center px-1">
                    <Image src={nabhEmblem} alt="" aria-hidden sizes="28px" className="h-7 w-auto" />
                    <span className="mt-[6px] font-sans text-[12.5px] font-bold leading-[1.25] text-azure">
                      NABH Accredited
                    </span>
                  </div>
                </div>
              </div>

              {/* The cards that float on the desktop photograph, as a plain
                  list: same icon, same two lines, no card, no drift. */}
              <ul className="flex flex-col gap-[14px] px-6 pb-9 pt-7">
                {hero.chips.map((c) => (
                  <li key={c.title} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-mint text-teal">
                      <PathIcon path={c.icon} size={17} strokeWidth={1.9} />
                    </span>
                    <span className="leading-tight">
                      <span className="block font-sans text-[15px] font-bold text-azure">{c.title}</span>
                      <span className="mt-[2px] block text-[13px] text-muted">{c.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* The rest of the column is the desktop's alone. */}
            <div className="max-[900px]:hidden">
            <p className="mt-6 max-w-[560px] text-[17px] leading-[1.7] text-body max-[600px]:text-[16px]">
              {hero.sub}
            </p>


            <div className="mt-9 flex flex-wrap gap-[14px] max-[600px]:mt-7">
              <BookingModal
                concernDefault={concernDefault}
                location="hero"
                page={modalPage}
                className={`${btnPrimary} max-[600px]:w-full`}
              >
                Book Non-Surgical Consultation →
              </BookingModal>
              <LaneLink
                lane="whatsapp"
                href={whatsappHref(lanes.waMessage)}
                location="hero"
                page={lanes.page}
                target="_blank"
                rel="noopener noreferrer"
                className={`${btnGhostLight} max-[600px]:w-full`}
              >
                <WhatsAppIcon size={17} />
                Chat on WhatsApp
              </LaneLink>
            </div>

            <ProofRow stats={hero.stats} className="mt-10" />
            </div>
          </div>

          {/* The photo plus its floating cards. The cards hang off the
              photo's edges on desktop; stacked there is no edge to hang
              from, so that set is hidden and the copy column carries its
              own further up. */}
          {/* Stretched to the copy column: at a fixed 470px the photo ended
              ~56px above the column's last row, and the hero looked
              unfinished at the bottom. */}
          <div className="relative max-[900px]:hidden">
            {/* Cropped as a file, not framed with object-position: the record
                says how. See `hero.photo.desktop`. */}
            <Photo
              src={hero.photo.desktop}
              alt={hero.photo.alt}
              className="h-full min-h-[470px] w-full rounded-[22px] shadow-card"
              imgClassName={hero.photo.desktopClass}
              sizes={HERO_DESKTOP_SIZES}
            />

            {hero.chips.map((c, i) => (
              <div key={c.title} className={`absolute ${c.pos ?? chipSlot(i).pos}`}>
                <HeroChip chip={c} drift={chipSlot(i).drift} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- WHY US STRIP ---------- */}
      {/* The reference's bare icon row — it takes the slot under the hero
          now that the consultation section is gone. Four points, from the
          client's screen rather than from `diffs`: that field is three long
          paragraphs written for the canonical page. */}
      {/* Deliberately the shortest band on the page. It is a reassurance
          strip between the hero and the evidence, not a section in its own
          right, and at full section height and type it was reading as one —
          four headings and four paragraphs' worth of weight for four
          phrases. Half the padding, a smaller glyph, a step down in type. */}
      {has(whyUs) && (
        <section className="reveal-section bg-cream py-[38px] max-[600px]:py-[30px]">
          <div className="mx-auto max-w-content px-6">
            <div
              data-stagger
              style={cols(whyUs.length)}
              // Two to a row below 900px. An odd last point takes the whole
              // row, centred, where it sat alone in the left column.
              className={`grid ${GRID_COLS_VAR} gap-x-8 gap-y-7 text-center max-[900px]:grid-cols-2 max-[900px]:[&>*:last-child:nth-child(odd)]:col-span-2`}
            >
              {whyUs.map((d) => (
                <div key={d.title} className="flex flex-col items-center">
                  <span className="text-teal">
                    <PathIcon path={d.icon} size={24} strokeWidth={1.8} />
                  </span>
                  {/* A paragraph, not a heading: the strip comes before the
                      page's first h2, and four h3 there were headings of a
                      section that has no heading. It is drawn the same. */}
                  <p className="mt-[10px] font-sans text-[15px] font-bold text-azure">{d.title}</p>
                  <p className={`mt-1 max-w-[250px] text-[13.5px] leading-[1.5] ${mutedLight}`}>{d.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- SYMPTOMS (hub pages) ---------- */}
      {/* The tick list of the inner pages, in place of the hub's old static
          list: the same idea, but it answers when a visitor ticks an item.
          Its book action is a link, with the tracking values the old list's
          button sent. */}
      {symptoms && has(symptoms.items) && (
        <RedesignChecklist
          eyebrow={symptoms.eyebrow}
          h2={symptoms.title}
          intro={symptoms.intro}
          items={symptoms.items}
          resultLead={symptoms.resultLead}
          cta={
            <LaneLink
              lane="book"
              href={lanes.bookHref}
              location="symptom_checklist"
              page={lanes.page}
              className={`${bookBtn} whitespace-nowrap max-[600px]:w-full`}
            >
              Book a Consultation
            </LaneLink>
          }
        />
      )}

      {/* ---------- YOUR FIRST CONSULTATION (hub pages) ---------- */}
      {/* Straight after the symptoms, where it answers "what happens when I
          come in?". On the old layout it was section 18 of 21. */}
      {consult && <ConsultOffer bookHref={lanes.bookHref} page={lanes.page} offer={consult} />}

      {/* ---------- ANATOMY (hub pages) ---------- */}
      {/* The canonical page's explainer, "Understanding … Anatomy": what the
          joint is made of, beside its labelled diagram. The hub's old layout
          had it and the first v2 hub did not. Cream, between the dark
          consultation band and the white videos. */}
      {anatomy && (
        <section className={`reveal-section bg-cream ${sectionPad}`}>
          <div className="mx-auto grid max-w-content grid-cols-[1fr_1.05fr] items-center gap-[56px] px-6 max-[900px]:grid-cols-1 max-[900px]:gap-9">
            <div>
              <SectionHead kicker={anatomy.eyebrow} title={anatomy.title} light />
              {has(anatomy.bullets) ? (
                <ul className="mt-6 flex flex-col gap-[14px]">
                  {anatomy.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3">
                      <span className="mt-[2px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                        <CheckIcon size={15} />
                      </span>
                      <span className="text-[15.5px] leading-[1.65] text-body">{b}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                (anatomy.paragraphs ?? []).map((p) => (
                  <p key={p} className={`mt-[18px] ${bodyLight}`}>
                    {p}
                  </p>
                ))
              )}
            </div>
            {anatomy.img && (
              <Image
                src={anatomy.img}
                alt={anatomy.alt}
                {...ANATOMY_IMG}
                sizes="(max-width: 900px) 100vw, 600px"
                className="h-auto w-full rounded-[20px] bg-white shadow-card"
              />
            )}
          </div>
        </section>
      )}

      {/* ---------- CALLBACK BAR ---------- */}
      {/* Before the treatments: the visitor has read the hero and the why-us
          strip and has not been asked for anything yet. Desktop only; see
          the component for why. */}
      {callbackPage && <CallbackBar concernDefault={concernDefault} page={callbackPage} />}

      {/* ---------- TREATMENTS ---------- */}
      {treatments && has(treatments.items) && (
        <section className={`reveal-section bg-cream ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <SectionHead kicker="The Alleviate Way" title={treatments.title} light />

            {/* Five cards, and no tab strip above them. The tabs held the same
                eight treatments the cards summarise, one at a time, behind a
                click — and the summary row sat underneath saying it again.

                Wrap with fixed widths rather than a grid, as the doctors band
                does, so the short last row (3 + 2, or 2 + 2 + 1 on a tablet)
                sits centred instead of leaving a hole on the right. The width
                is the grid's own arithmetic for `treatmentCols` columns.

                Below 600px, the same sideways rail as the conditions: five
                square photos stacked ran to ~2,800px. */}
            <div
              data-stagger
              style={cols(treatmentCols(treatments.items.length))}
              className={`${headGap} flex flex-wrap justify-center gap-6 max-[900px]:gap-5 max-[600px]:-mx-6 max-[600px]:flex-nowrap max-[600px]:justify-start max-[600px]:snap-x max-[600px]:scroll-px-6 max-[600px]:snap-mandatory max-[600px]:gap-4 max-[600px]:overflow-x-auto max-[600px]:px-6 max-[600px]:[scrollbar-width:none] max-[600px]:[&::-webkit-scrollbar]:hidden`}
            >
              {treatments.items.map((t, i) => {
                const step = String(i + 1).padStart(2, "0");
                return (
                <article
                  key={t.title}
                  className="hover-lift group relative flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-white shadow-card-sm transition-colors hover:border-teal/45 w-[calc((100%-(var(--cols)-1)*24px)/var(--cols))] max-[900px]:w-[calc((100%-20px)/2)] max-[600px]:w-[286px] max-[600px]:shrink-0 max-[600px]:snap-start"
                >
                  {/* A hairline that fills in from the left on hover. It is
                      the whole colour signal on the card, so the card itself
                      can stay white and let the photograph carry it. */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 z-[2] h-[3px] origin-left scale-x-0 bg-gradient-to-r from-teal to-lime transition-transform duration-500 ease-smooth group-hover:scale-x-100"
                  />

                  {treatmentPhotos ? (
                    <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-mint via-[#eef3ee] to-cream">
                      {/* Square and contained rather than cropped: these are
                          shot 1:1 and the client wants the whole frame. */}
                      <Photo
                        src={t.img}
                        alt={t.alt ?? t.title}
                        className="h-full w-full"
                        imgClassName={`${t.cover ? "object-cover" : "object-contain"} transition-transform duration-500 group-hover:scale-[1.04]`}
                        sizes="(max-width: 600px) 286px, (max-width: 900px) 50vw, 380px"
                      />

                      {/* The step number, so five cards read as one sequence
                          rather than five unrelated tiles. */}
                      <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 font-sans text-[12.5px] font-bold text-teal shadow-card-sm backdrop-blur-[2px]">
                        {step}
                      </span>

                      {/* Over the foot of the frame rather than under it: the
                          cards are a row, and a line of type inside one body
                          and not the others pushes that card's link off the
                          line the other four sit on. */}
                      {t.note && (
                        <span className="absolute inset-x-3 bottom-3 rounded-[9px] bg-azure-deep/85 px-[10px] py-[7px] text-center font-sans text-[11.5px] font-semibold leading-[1.3] text-white backdrop-blur-[3px]">
                          {t.note}
                        </span>
                      )}

                      {/* The glyph rides the opposite corner of the photograph,
                          and costs the body no height. */}
                      <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-teal shadow-card-sm backdrop-blur-[2px]">
                        <PathIcon path={t.icon} size={17} strokeWidth={1.8} />
                      </span>
                    </div>
                  ) : (
                    // No photograph, no tile: the glyph and the step number
                    // head the card, and the card is its text.
                    <div className="flex items-center justify-between px-5 pt-5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[11px] bg-mint text-teal">
                        <PathIcon path={t.icon} size={20} strokeWidth={1.8} />
                      </span>
                      <span className="font-sans text-[12.5px] font-bold text-teal">{step}</span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                    <h3 className="font-sans text-[17px] font-bold leading-[1.35] text-azure">
                      {/* The treatment's name is the link text: these are the
                          links the hub's old layout carried to its treatment
                          pages. The button below still opens the form. */}
                      {t.href ? (
                        // Inline, so the arrow follows the last word of a
                        // title that wraps instead of standing off to the right.
                        <Link href={t.href} className="hover:text-teal">
                          {t.title}
                          <ArrowUpRight size={15} className="ml-1 inline align-[-1px] text-teal" />
                        </Link>
                      ) : (
                        t.title
                      )}
                    </h3>
                    <p className={`mb-5 mt-[6px] text-[14px] leading-[1.6] ${mutedLight}`}>{t.text}</p>

                    {/* Pinned to the foot so the links sit on one line across
                        the row whatever the copy above them does. The rule
                        makes any slack above it read as padding, as on the
                        condition cards. */}
                    <div className="-mx-5 mt-auto border-t border-card-border px-5 pt-4">
                      <BookingModal
                        concernDefault={concernDefault}
                        location={`treatment_${i + 1}`}
                        page={modalPage}
                        // 40px high for a thumb: 10px of padding each way,
                        // and margins that take it back, so nothing moves.
                        className="press -my-[10px] inline-flex cursor-pointer items-center gap-[6px] border-0 bg-transparent px-0 py-[10px] font-sans text-[13.5px] font-bold text-teal transition-colors hover:text-azure"
                      >
                        Discuss this treatment
                        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-[3px]">
                          →
                        </span>
                      </BookingModal>
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ---------- FIND YOUR CONDITION ---------- */}
      {conditions && has(conditions.items) && (
        <section className={`reveal-section bg-white ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <SectionHead
              kicker="Is this you?"
              title={conditions.title}
              intro={conditions.intro}
              light
            />
            {/* Tiles rather than tabs. A visitor arriving on "is this you?"
                is scanning for their own condition, and a tab strip shows one
                at a time — they have to click through to find out whether
                theirs is here at all.

                Below 600px the six become a sideways rail. Stacked, six cards
                carrying a 190px illustration each ran to about 2,400px for
                one section, and a visitor whose condition is the sixth had to
                scroll past five to find it.

                Wrap with fixed widths rather than a grid, as the treatments
                and the doctors do: a record can carry five or fourteen
                conditions, and a grid left the short last row hard against
                the left edge. The width is the grid's own arithmetic, so six
                cards sit exactly where the grid put them. */}
            <div
              data-stagger
              style={cols(conditionCols(conditions.items.length))}
              className={`${headGap} flex flex-wrap justify-center gap-6 max-[600px]:-mx-6 max-[600px]:flex-nowrap max-[600px]:justify-start max-[600px]:snap-x max-[600px]:scroll-px-6 max-[600px]:snap-mandatory max-[600px]:gap-4 max-[600px]:overflow-x-auto max-[600px]:px-6 max-[600px]:[scrollbar-width:none] max-[600px]:[&::-webkit-scrollbar]:hidden`}
            >
              {/* Cream fill on a white band: `cardLight` is white, and a white
                  card on a white band is a shadow with no card inside it. */}
              {conditions.items.map((c) => {
                // On a hub page a card is the link to its condition's own
                // page, where one exists. A card with no page stays a card.
                const Card: ElementType = c.href ? Link : "article";
                return (
                <Card
                  key={c.name}
                  {...(c.href ? { href: c.href } : {})}
                  className={`hover-lift flex w-[calc((100%-(var(--cols)-1)*24px)/var(--cols))] flex-col overflow-hidden rounded-[16px] border border-card-border bg-cream shadow-card-sm max-[900px]:w-[calc((100%-24px)/2)] max-[600px]:w-[286px] max-[600px]:shrink-0 max-[600px]:snap-start ${
                    c.href ? "group transition-colors hover:border-teal/45" : ""
                  }`}
                >
                  {/* The illustration is most of the card, and the title sits on
                      its foot over a scrim, so the body below is only the list.
                      The file is 380px tall: 270px here is a downscale at DPR 1.
                      `sizes` is the drawn width after the cover scale, which
                      overflows the box; the box width would fetch a blurry file. */}
                  {/* The scrim is 95% at the foot and 80% half-way up. At 85/45 the
                      white title measured 3.1:1 on the lightest photographs, and
                      the top line of a two-line title sits at the half-way mark. */}
                  <div className="relative">
                    <Photo
                      src={c.img}
                      alt={c.name}
                      label={c.name}
                      className="h-[270px] w-full max-[600px]:h-[330px]"
                      imgClassName={c.pos}
                      sizes="(max-width: 600px) 660px, 540px"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-azure-deep/95 via-azure-deep/80 to-transparent px-5 pb-[14px] pt-12 max-[600px]:px-4 max-[600px]:pb-3">
                      <h3 className="font-sans text-[18px] font-bold leading-[1.25] text-white max-[600px]:text-[16.5px]">
                        {c.name}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-4 pt-[14px] max-[600px]:px-4 max-[600px]:pb-[14px] max-[600px]:pt-3">
                    {/* The symptoms, not the definition, carry this section:
                        someone scanning it is matching their own shoulder
                        against a list. The definition follows under a rule.
                        Both are `copyLight` at 15px: the client could not read
                        this card at 13-14px in `text-muted`. */}
                    {has(c.signs) && (
                      <ul className="mb-[10px] flex flex-col gap-[3px]">
                        {c.signs.map((sign) => (
                          <li key={sign} className={`flex gap-[8px] text-[15px] leading-[1.45] ${copyLight}`}>
                            <span className="mt-[8px] h-[5px] w-[5px] shrink-0 rounded-full bg-teal" />
                            {sign}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* `mt-auto`: the grid equalises the cards, so a condition whose
                        symptoms wrap to four lines left its rule sitting above
                        its neighbours'. Pushed to the foot, the rules line up
                        across a row. */}
                    {/* With no symptoms above it the line is the card's whole
                        body: no rule to part it from nothing, and a size up. */}
                    <p
                      className={
                        has(c.signs)
                          ? `mt-auto border-t border-card-border pt-2 text-[15px] leading-[1.55] ${copyLight}`
                          : `text-[16px] leading-[1.55] ${copyLight} max-[600px]:text-[15px]`
                      }
                    >
                      {c.desc}
                    </p>
                    {/* Pinned to the foot, so the links of a row sit on one line. */}
                    {c.href && (
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 font-sans text-[13.5px] font-bold text-teal group-hover:text-azure">
                        Read more
                        <ArrowUpRight size={14} />
                      </span>
                    )}
                  </div>
                </Card>
                );
              })}
            </div>

            {/* The inner pages no card above links to. Kept as plain links
                so every inner page is one click from its hub. */}
            {has(conditions.more) && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <span className={`text-[14px] font-semibold ${mutedLight} max-[600px]:basis-full max-[600px]:text-center`}>
                  More conditions we treat:
                </span>
                {conditions.more.map((c) => (
                  <Link
                    key={c.href}
                    href={c.href}
                    className="inline-flex items-center gap-1 rounded-full border border-teal/45 bg-white px-4 py-[8px] font-sans text-[14px] font-bold text-azure hover:border-teal"
                  >
                    {c.name}
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ---------- DIAGNOSIS ---------- */}
      {diagnosis && has(diagnosis.steps) && (
        <section className={`reveal-section bg-cream ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <SectionHead kicker="Our process" title={diagnosis.title} light />
            <DiagnosisPath steps={diagnosis.steps} />
          </div>
        </section>
      )}

      {/* ---------- NON-SURGICAL VS SURGERY ---------- */}
      {/* One table, not two cards side by side. As separate cards a visitor
          had to read "Recovery time" twice, in two places, and hold the
          first answer in their head to compare it with the second. A shared
          row puts the two answers on the same line, and the tick and cross
          carry the verdict so the eye can skim the column without reading. */}
      {has(comparison) && (
        <section className={`reveal-section bg-azure-deep ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <SectionHead kicker="Why non-surgical" title="Non-surgical care vs. surgery" />

            <div className={`${card} relative ${headGap} overflow-hidden`}>
              {/* The Alleviate column tinted top to bottom, the "recommended
                  plan" of a pricing table. Drawn as one band on a copy of the
                  rows' grid, so it lines up with the cells at every width. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 grid grid-cols-[0.8fr_1fr_1fr] gap-6 px-8 max-[600px]:gap-3 max-[600px]:px-4"
              >
                <span className="col-start-2 -mx-3 bg-lime/[.06] max-[600px]:-mx-[6px]" />
              </div>

              {/* Three columns at every width. Stacking each row into
                  label / tick / cross put the two answers one above the other,
                  which is the comparison the single table exists to avoid —
                  so phones get tighter padding instead of a stack. The type
                  is 15px there and 16px on desktop, and the grey columns are
                  a lighter grey: the client found the table hard to read
                  (call of 13 Oct 2026).
                  The headings shorten there too: "Alleviate — non-surgical"
                  wrapped to three lines in a 100px column.
                  0.8fr for the labels: the shortest text had the widest
                  column, and a ~300px gap in every row. */}
              <div className="relative grid grid-cols-[0.8fr_1fr_1fr] items-end gap-6 border-b border-white/[.12] px-8 py-6 max-[600px]:gap-3 max-[600px]:px-4 max-[600px]:py-4">
                <div />
                <div className="font-sans text-[16.5px] font-bold text-lime max-[600px]:text-[15px]">
                  <span className="max-[600px]:hidden">Alleviate — non-surgical</span>
                  <span className="hidden max-[600px]:inline">Alleviate</span>
                </div>
                <div className={`font-sans text-[16.5px] font-bold ${TABLE_GREY} max-[600px]:text-[15px]`}>
                  <span className="max-[600px]:hidden">Traditional surgery</span>
                  <span className="hidden max-[600px]:inline">Surgery</span>
                </div>
              </div>

              {/* Rows arrive one by one, leading the eye down the comparison. */}
              <RevealRows as="dl" className="relative">
                {comparison.map((r, i) => (
                  <div
                    key={r.label}
                    style={{ transitionDelay: `${i * 140}ms` }}
                    className="grid grid-cols-[0.8fr_1fr_1fr] items-start gap-6 border-b border-white/[.08] px-8 py-[15px] last:border-0 max-[600px]:gap-3 max-[600px]:px-4 max-[600px]:py-3"
                  >
                    <dt className={`text-[16px] font-semibold ${TABLE_GREY} max-[600px]:text-[15px]`}>{r.label}</dt>
                    <dd className="flex items-start gap-[10px] font-sans text-[16px] font-bold text-white max-[600px]:gap-[6px] max-[600px]:text-[15px]">
                      <span className="mt-[1px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-lime text-azure-deep max-[600px]:h-4 max-[600px]:w-4">
                        <CheckIcon size={11} />
                      </span>
                      {r.nonSurgical}
                    </dd>
                    <dd className={`flex items-start gap-[10px] text-[16px] ${TABLE_GREY} max-[600px]:gap-[6px] max-[600px]:text-[15px]`}>
                      <span className="mt-[2px] shrink-0 text-[#e8a08d]">
                        <CrossIcon size={15} />
                      </span>
                      {r.surgery}
                    </dd>
                  </div>
                ))}
              </RevealRows>
            </div>

            {/* The table's caveat, as a note a visitor cannot miss: the client
                found it lost in grey under the table (call of 13 Oct 2026).
                The table compares two kinds of care, and this line is what
                keeps it from reading as a promise. Gold label, white text. */}
            <p className="mt-6 flex items-start gap-3 rounded-[12px] border border-lime/40 bg-white/[.06] px-5 py-4 text-[15.5px] leading-[1.6] text-white max-[600px]:text-[15px]">
              <span className="shrink-0 font-sans font-bold uppercase tracking-[1.4px] text-lime">Note</span>
              <span>
                Suitability depends on your diagnosis. Your specialist will advise the safest effective option for you.
              </span>
            </p>
          </div>
        </section>
      )}

      {/* ---------- WARNING SIGNS ---------- */}
      {/* One row, and unmistakably a warning: the band carries the clay
          alert tint rather than sitting on plain white, and the cards take
          the clay rule and glyph the site reserves for red flags. Five in a
          row means no orphan card on the second line, which is what the
          four-up grid left. */}
      {warnings && has(warnings.items) && (
        <section className={`reveal-section bg-alert-tint ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <div className="mx-auto max-w-[820px] text-center">
              <div className={`inline-flex items-center gap-[9px] rounded-full bg-alert/10 px-[14px] py-[6px] font-sans text-[12.5px] font-bold uppercase tracking-[2px] ${WARNING_LABEL_TEXT}`}>
                <span className="h-[7px] w-[7px] rounded-full bg-alert" />
                Warning signs
              </div>
              <h2 className={`${h2Light} text-azure`}>
                {/* Clay text, not a filled block: the block was the heaviest thing on
                    the line and pulled the eye left of the centred pill. */}
                {highlightWord(warnings.title, ["Doctor", "Specialist"], "bg-transparent !px-0 text-alert")}
              </h2>
            </div>
            <div
              data-stagger
              style={cols(warningCols(warnings.items.length))}
              className={`${headGap} grid ${GRID_COLS_VAR} gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1`}
            >
              {warnings.items.map((w, i) => (
                <div
                  key={i}
                  className="hover-lift group relative flex items-start gap-[14px] overflow-hidden rounded-[14px] border border-alert/20 bg-white px-4 py-[18px] shadow-card-sm"
                >
                  {/* The rule across the top rather than down the side: five
                      cards in a row, and a side rule on each read as a stack
                      of bars. */}
                  <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-alert" />
                  {/* Solid clay, not a tint. At 12% the glyph was the faintest
                      thing on a band whose whole job is to be noticed.
                      Beside the text rather than above it: stacked, each card
                      was a 44px tile, a gap and two short lines, which is a
                      lot of height for one sentence. */}
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-alert text-white shadow-[0_5px_14px_rgba(176,71,47,.26)]">
                    <PathIcon path={w.icon} size={19} strokeWidth={1.9} />
                  </div>
                  <div>
                    {w.urgent && (
                      <div className="mb-[3px] font-sans text-[11px] font-bold uppercase tracking-[1.4px] text-alert">
                        Seek emergency care
                      </div>
                    )}
                    <p className="text-[14px] font-semibold leading-[1.45] text-[#37474f]">{w.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* An underlined phrase inside a sentence, at 14.5px, was the
                one ask on the page that did not look like one — and it closes
                the section a visitor reads when they are most likely to act. */}
            <div className="mt-8 text-center">
              {/* Not "don't wait for it to settle": fear-based wording, NMC
                  clause 8.1(i). The client asked for this line on the call of
                  13 Oct 2026. It sends the visitor to a doctor, any doctor. */}
              <p className="font-sans text-[16px] font-bold text-azure">
                If you notice any of these, consult a doctor immediately.
              </p>
              <BookingModal
                concernDefault={concernDefault}
                location="warning_signs"
                page={modalPage}
                className={`${btnPrimary} mt-[18px] max-[600px]:w-full`}
              >
                Book a Consultation →
              </BookingModal>
            </div>
          </div>
        </section>
      )}

      {/* ---------- DOCTORS ---------- */}
      {has(doctors) && (
        <section className={`reveal-section bg-cream ${sectionPad}`}>
          <div className="mx-auto max-w-content px-6">
            <SectionHead kicker="Our doctors" title="Real credentials, not one doctor stretched thin" light />
            <div
              data-stagger
              // Wrap with fixed widths rather than a grid, so an incomplete last
              // row would sit centred. Eight fill it: 4 + 4, and 2 x 4 on a phone.
              className={`${headGap} flex flex-wrap justify-center gap-x-8 gap-y-11 max-[600px]:gap-x-5 max-[600px]:gap-y-8`}
            >
              {doctors.map((d) => (
                <div
                  key={d.slug}
                  className="w-[calc((100%-96px)/4)] text-center max-[900px]:w-[calc((100%-32px)/2)] max-[600px]:w-[calc((100%-20px)/2)]"
                >
                  {/* The reference drew these as initials because it had no
                      photography. We have it — public/images/doc-*.webp — so
                      the initials are only the fallback. `object-top` keeps
                      the crop on the face rather than the middle of the frame. */}
                  {d.img ? (
                    <Photo
                      src={d.img}
                      alt={d.name}
                      className="mx-auto h-[110px] w-[110px] rounded-full bg-white"
                      imgClassName="object-top"
                      sizes="110px"
                    />
                  ) : (
                    <span className="mx-auto flex h-[110px] w-[110px] items-center justify-center rounded-full bg-teal font-display text-[30px] font-light text-white">
                      {initials(d.name)}
                    </span>
                  )}
                  <h3 className="mt-[18px] font-sans text-[16px] font-bold text-azure">{d.name}</h3>
                  <p className={`mt-2 text-[14px] leading-[1.55] ${mutedLight}`}>{d.quals}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- AWARDS ---------- */}
      {/* <Awards /> rather than the reference's year-and-title tiles: those
          threw away the ceremony photography, which is the part that reads
          as recognition rather than as a list. Its own band is white, which
          keeps the alternation. */}
      {/* On an ad landing page it is wrapped, so that reaching it opens the
          callback form once — the page's only CTA that asks before it is
          clicked. See the component for why this band and why once per tab. */}
      {awards &&
        (scrollPopup ? (
          <ScrollBookingPopup concernDefault={concernDefault}>{awardsBand}</ScrollBookingPopup>
        ) : (
          awardsBand
        ))}

      {/* ---------- PATIENT REVIEWS ---------- */}
      {/* The client's request of 21 Nov 2026; empty on the two pages whose
          ads are running. Sits before the clinic ratings and the FAQs. */}
      <LpTestimonials reviews={reviews} videos={videos} />

      {/* ---------- CLINIC RATINGS ---------- */}
      {/* Where the patient reviews were. The client's replacement (call of
          13 Oct 2026): the five clinics, each linked to its own Google
          listing, so a visitor reads the rating at its source. */}
      <ClinicRatings />

      {/* ---------- FAQs ---------- */}
      {/* Shared with the home page too. Its default band is this page's:
          cream, with a hairline that parts it from the cream stories band. */}
      {has(faqs) && <FaqBand items={faqs} jsonLd={record.faqJsonLd} />}

      {/* ---------- CLOSING CTA ---------- */}
      {/* A lime card on the same cream, as in the mock-up. No top padding:
          the FAQ's bottom padding is already the gap, and the card's own
          edge marks the new section, so the space is not doubled. Book opens
          the modal, as every other book action in this body does. */}
      {/* A hub page has routes off it, so there Book is the link to
          `lanes.bookHref`, beside Call and WhatsApp, and the card reports as
          `final_cta`: the three lanes and the key of the hub's old last band. */}
      {closing && (
        <ClosingCta
          sub={closing.sub}
          lanes={lanes}
          location={hub ? HUB_CLOSING_LOCATION : "closing_cta"}
          whatsapp={hub}
          modalConcern={hub ? undefined : concernDefault}
          band={has(faqs) ? "bg-cream" : `bg-cream ${CLOSING_PAD_TOP}`}
        />
      )}

      {/* ---------- RELATED READING (hub pages) ---------- */}
      {/* The blog posts about this condition, as on the inner pages. A short
          list after the close, not a band of cards: it keeps the posts one
          click from the hub without putting a route off the page above the
          book action. */}
      {has(reading) && (
        <section className="reveal-section border-t border-card-border bg-white py-[72px] max-[600px]:py-12">
          <div className="mx-auto max-w-content px-6">
            <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">Related reading</h2>
            <div className="mt-7 grid grid-cols-3 gap-5 max-[900px]:grid-cols-1">
              {reading.map((b) => (
                <Link key={b.href} href={b.href} className="group flex items-center gap-4">
                  <Photo
                    src={b.img}
                    alt={b.name}
                    label={b.category}
                    className="h-[64px] w-[84px] shrink-0 rounded-[10px]"
                    sizes="84px"
                  />
                  <span className="text-[15px] font-semibold leading-[1.4] text-azure group-hover:text-teal">
                    {b.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
