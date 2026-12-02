import Image, { getImageProps } from "next/image";
import Link from "next/link";
import type { CSSProperties, ElementType } from "react";
import nabhEmblem from "@/public/images/brand/nabh-emblem.png";

import { whatsappHref } from "@/restructure-lp/data/conversion";
import type { LandingRecord, LandingChip, LandingStat } from "@/restructure-lp/data/landing/record";

import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import LaneLink from "@/restructure-lp/components/ui/LaneLink";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import Placeholder from "@/restructure-lp/components/ui/Placeholder";
import { PathIcon, WhatsAppIcon, CheckIcon } from "@/restructure-lp/components/icons";
import Awards from "@/restructure-lp/components/sections/Awards";
// The two bands a hub page shares with its inner pages.
import ConsultOffer from "@/restructure-lp/components/sections/ConsultOffer";
import { SymptomMatcher } from "@/restructure-lp/components/sections/InteractiveBands";
// The two bands the home page shares with this template.
import FaqBand from "@/restructure-lp/components/sections/FaqBand";
import ClosingCta from "@/restructure-lp/components/sections/ClosingCta";

import LpTestimonials from "@/components/landing-v2/LpTestimonials";
import type { PageReview } from "@/lib/pageReviews";
import type { VideoTestimonial } from "@/data/conditionPages";
import ClinicRatings from "./ClinicRatings";
import GoogleG from "@/restructure-lp/components/ui/GoogleG";
import ScrollBookingPopup from "./ScrollBookingPopup";
import { cols, GRID_COLS_VAR, has, SectionHead } from "./parts";
// The sections the compare pages offer in more than one design, one
// file each. Each draws today's design unless its variant is chosen.
import { COMPARE_PAGES } from "@/restructure-lp/pages";
import { VariantProvider } from "@/restructure-lp/components/variants/VariantContext";
import ConsultSection from "@/restructure-lp/components/variants/ConsultSection";
import TreatmentsSection from "@/restructure-lp/components/variants/TreatmentsSection";
import ConditionsSection from "@/restructure-lp/components/variants/ConditionsSection";
import CompareSection from "@/restructure-lp/components/variants/CompareSection";
import WarningsSection from "@/restructure-lp/components/variants/WarningsSection";
import DoctorsSection from "@/restructure-lp/components/variants/DoctorsSection";
import ClinicsSection from "@/restructure-lp/components/variants/ClinicsSection";
import DiagnosisSection from "@/restructure-lp/components/variants/DiagnosisSection";
import {
  bookBtn,
  btnGhostLight,
  btnPrimary,
  copyLight,
  eyebrowLight,
  bodyLight,
  mutedLight,
  sectionPad,
} from "@/restructure-lp/components/ui/tokens";

/**
 * HOW TO ADD A CONDITION
 *
 * This file is the v2 design the client approved on /lp-shoulder-v2/, as a
 * template. A new page is one data record and one route file. Do not edit
 * this file to add a page.
 *
 * 1. Write the record: data/landing/<condition>.ts, exporting a
 *    `LandingRecord` (the type, with a note on every field, is in
 *    data/landing/record.ts). Copy data/landing/shoulder-pain.ts and change it.
 *      Required: `lanes` (use `conditionLanes[slug]` from data/conversion.ts,
 *                which sets the tracking `page`), `concernDefault`, and
 *                `hero` — eyebrow, h1Lead, h1Accent, sub, photo, chips,
 *                stats (`standardHeroStats()` gives the usual two).
 *      Optional: every other band. Leave the field out and the band is not
 *                drawn. Lists can be any length.
 *    Read shared copy from data/conditionPages.ts where the canonical page
 *    already says it, as shoulder-pain.ts does, so the two cannot drift apart.
 *    A condition with a canonical page and no client copy of its own does not
 *    need a hand-written record: `buildLandingRecord` in data/landing/build.ts
 *    makes one from that page's copy, and the ten /lp/{condition}/ pages are
 *    built that way. An ad landing page's record must also pass `adSafe`
 *    (data/landing/adSafe.ts), which the builder runs.
 *
 * 2. Put the images in public/images/ and give the record their paths:
 *      hero-<condition>-v2-desktop.jpg   about 1.17:1, subject on the right
 *      hero-<condition>-v2-phone.jpg     portrait, subject fills the frame
 *      cond-v2-<name>.webp               one per condition card, about 2:1
 *      pillar-<name>.jpg                 one per treatment card, square 800px
 *
 * 3. Wire the route. An ad landing page is app/lp-<condition>-v2/page.tsx:
 *      <LandingPage record={kneePainRecord} />
 *      <GoogleAdsTag />
 *    with `robots: { index: false, follow: false }` in its metadata. Copy
 *    app/lp-shoulder-v2/page.tsx. A condition hub page, /{condition}/, is
 *    <ConditionHubPage record={…} /> instead: the same body between
 *    the sitewide Header and Footer. Its record comes from `buildHubRecord`
 *    (`hubRecords` in data/landing/index.ts), which sets `hub: true` and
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
 * `LandingRecord` in data/landing/record.ts.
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
 * REVIEW: the clinic must name the accredited branch and give the official
 * NABH logo before the claim goes live (NMC clause 8.3(i), audit N34). The
 * same label as components/ui/NabhTile.tsx and the home hero.
 */
const NABH_REVIEW = "Name the accredited branch, official NABH logo";

/**
 * The landing pages keep the closing heading they launched with. Their NMC
 * copy changes wait for the client (rules: N43, N44). Hub pages use the
 * neutral default in ClosingCta.
 */
const LP_CLOSING_HEADING = (
  <>
    Get back to <em className="italic">doing what you love</em>
  </>
);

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


/**
 * One of the three proof cards on the desktop photograph. A phone draws the
 * same three as a plain list under its photograph.
 */
function HeroChip({ chip, drift }: { chip: LandingChip; drift: CSSProperties }) {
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
 * three line up on both lines. The emblem is 44px, larger than the figures,
 * at the client's request (call of 19 Oct 2026). Before, the NABH tile sat on
 * a row of its own above the figures, and the two rows had no common edge but
 * the left one.
 *
 * components/ui/NabhTile.tsx is the site's version and is built for a dark
 * band, so it is not used on this white hero.
 *
 * No count of patients treated: NMC clause 8.1(iii) bans it, and the client
 * had it removed on 13 Oct 2026.
 */
function ProofRow({ stats, className = "" }: { stats: LandingStat[]; className?: string }) {
  const cell = "flex flex-col px-7 py-[18px]";
  const label = "mt-3 whitespace-nowrap text-[14px] leading-none text-muted";
  return (
    <div
      style={cols(stats.length + 1)}
      className={`inline-grid ${GRID_COLS_VAR} divide-x divide-card-border rounded-[16px] border border-card-border bg-white shadow-card-sm ${className}`}
    >
      <div className={cell}>
        <Image src={nabhEmblem} alt="" aria-hidden sizes="44px" className="h-[44px] w-auto self-start" />
        <span className={label}>NABH Accredited</span>
        <span className="mt-2 max-w-[150px] text-[11px] leading-snug">
          <Placeholder label={NABH_REVIEW} />
        </span>
      </div>
      {stats.map((st) => {
        // A figure with an `href` links to the band that backs it: the
        // clinic count to the clinic map.
        const Cell: ElementType = st.href ? "a" : "div";
        return (
          <Cell
            key={st.label}
            href={st.href}
            className={`${cell} ${st.href ? "group transition-colors hover:bg-mint/40" : ""}`}
          >
            {/* A fixed 44px line, the height of the NABH emblem, so the
                labels share a line. The figure sits at its foot. */}
            <span className="flex h-[44px] items-end font-sans text-[30px] font-extrabold leading-none text-azure">
              {st.google && <GoogleG size={22} className="mr-2 shrink-0 self-center" />}
              {st.value}
              {st.suffix && <span className="text-[17px] font-bold text-muted">{st.suffix}</span>}
            </span>
            <span className={`${label} ${st.href ? "underline-offset-4 group-hover:text-teal group-hover:underline" : ""}`}>
              {st.label}
            </span>
          </Cell>
        );
      })}
    </div>
  );
}

/**
 * The page body: `<main>` and every band in it, and nothing around it.
 *
 * No header, no footer, no floating buttons. The caller wraps it in the chrome
 * the page needs — ./LandingPage.tsx for the ad landing pages, the sitewide
 * Header and Footer for a condition hub page.
 */
export default function LandingBody({
  record,
  scrollPopup = false,
  reviews,
  videos,
}: {
  record: LandingRecord;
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
  const { conditions, diagnosis, comparison, warnings, doctors, doctorVideos, awards, faqs, closing } = record;
  const { symptoms, consult, anatomy, reading, hub = false } = record;
  // The site pages (the hubs) draw small grey copy darker than the landing
  // pages do: the client found it hard to read. The landing pages keep the
  // design the client approved for the ads. The comparison table is lighter
  // on both (TABLE_GREY in components/variants/CompareSection.tsx).
  const readLight = hub ? copyLight : mutedLight;
  // A hub page's popups report under its tracking key, as its links do and as
  // its old layout did. An ad landing page's popups report the URL path.
  const modalPage = hub ? lanes.page : undefined;

  // The variant sections, on the -v2 pages only.
  const compare = COMPARE_PAGES.includes(lanes.page);
  // The site's own awards band: ceremony photography, played in an on-site modal.
  const awardsBand = <Awards landing />;
  // The diagnosis band, wrapped in the scroll pop-up on an ad landing page.
  const diagnosisBand = diagnosis && <DiagnosisSection diagnosis={diagnosis} hub={hub} />;

  const body = (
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
                    const Cell: ElementType = st.href ? "a" : "div";
                    return (
                      <Cell key={st.label} href={st.href} className="block px-1">
                        <span className="flex justify-center text-teal">
                          {st.google ? <GoogleG size={22} /> : <PathIcon path={st.icon} size={22} strokeWidth={1.8} />}
                        </span>
                        <div className="mt-2 font-sans text-[21px] font-extrabold leading-none text-azure">
                          {st.value}
                          {st.suffix && <span className="text-[14px] font-bold text-muted">{st.suffix}</span>}
                        </div>
                        <div
                          className={`mt-[5px] text-[12.5px] leading-[1.3] text-muted ${st.href ? "underline decoration-card-border underline-offset-[3px]" : ""}`}
                        >
                          {st.label}
                        </div>
                      </Cell>
                    );
                  })}
                  <div className="flex flex-col items-center px-1">
                    <Image src={nabhEmblem} alt="" aria-hidden sizes="40px" className="h-10 w-auto" />
                    <span className="mt-[6px] font-sans text-[12.5px] font-bold leading-[1.25] text-azure">
                      NABH Accredited
                    </span>
                    <span className="mt-1 text-[10.5px] leading-snug">
                      <Placeholder label={NABH_REVIEW} />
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
                  <p className={`mt-1 max-w-[250px] text-[13.5px] leading-[1.5] ${readLight}`}>{d.text}</p>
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
        <SymptomMatcher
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
      {callbackPage && (
        <ConsultSection
          concernDefault={concernDefault}
          callbackPage={callbackPage}
          // Read from the hero, as LandingPage.tsx does for the header strip.
          scanIncluded={hero.chips.some((c) => /ultrasound/i.test(c.title))}
          hub={hub}
          includesOverride={record.consultIncludes}
        />
      )}

      {/* ---------- TREATMENTS ---------- */}
      {treatments && has(treatments.items) && (
        <TreatmentsSection treatments={treatments} concernDefault={concernDefault} modalPage={modalPage} hub={hub} />
      )}

      {/* ---------- FIND YOUR CONDITION ---------- */}
      {conditions && has(conditions.items) && <ConditionsSection conditions={conditions} hub={hub} />}

      {/* ---------- YOUR FIRST CONSULTATION (hub pages) ---------- */}
      {/* After "Is this you?", not straight after the symptom list. That list
          ends in a Book button, and a second booking band right under it read
          as pushy. Here it answers "what happens when I come in?" for a reader
          who just found their condition. */}
      {consult && <ConsultOffer bookHref={lanes.bookHref} page={lanes.page} offer={consult} />}

      {/* ---------- DIAGNOSIS ---------- */}
      {/* On an ad landing page, reaching this band opens the callback form
          once (call of 19 Oct 2026: the pop-up at the first visit section). */}
      {diagnosis &&
        has(diagnosis.steps) &&
        (scrollPopup ? (
          <ScrollBookingPopup concernDefault={concernDefault} location="first_visit_scroll">
            {diagnosisBand}
          </ScrollBookingPopup>
        ) : (
          diagnosisBand
        ))}

      {/* ---------- NON-SURGICAL VS SURGERY ---------- */}
      {has(comparison) && <CompareSection comparison={comparison} />}

      {/* ---------- WARNING SIGNS ---------- */}
      {warnings && has(warnings.items) && (
        <WarningsSection warnings={warnings} concernDefault={concernDefault} modalPage={modalPage} />
      )}

      {/* ---------- DOCTORS ---------- */}
      {has(doctors) && <DoctorsSection doctors={doctors} doctorVideos={doctorVideos} hub={hub} />}

      {/* ---------- AWARDS ---------- */}
      {/* <Awards /> rather than the reference's year-and-title tiles: those
          threw away the ceremony photography, which is the part that reads
          as recognition rather than as a list. Its own band is white, which
          keeps the alternation. */}
      {awards && awardsBand}

      {/* ---------- PATIENT REVIEWS ---------- */}
      {/* The client's request of 21 Nov 2026; empty on the two pages whose
          ads are running, and never passed on a hub page. */}
      <LpTestimonials reviews={reviews} videos={videos} />

      {/* ---------- CLINICS ---------- */}
      {/* Where the patient reviews were. An ad landing page draws the five
          clinics on a map of the city, with stars and no rating figure and no
          link out (call notes of 19 Oct 2026). A hub page keeps the cards
          that link to each clinic's Google listing. */}
      {hub ? <ClinicRatings /> : <ClinicsSection />}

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
          heading={hub ? undefined : LP_CLOSING_HEADING}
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
                    alt=""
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

  // The compare pages (every -v2 page) wrap the body in the variant choice.
  // Every other page has no provider, so each section draws `current`. The
  // switcher (variants/VariantSwitcher.tsx) is off the pages since 28 Oct
  // 2026: the user picked the designs (LIVE_CHOICE in variants/variants.ts).
  if (!compare) return body;
  return <VariantProvider base={record.variants}>{body}</VariantProvider>;
}
