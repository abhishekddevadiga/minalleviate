import { conditionLanes, type LaneConfig } from "@/data/conversion";
import { placeholderSocialProof, type ConditionPage } from "@/data/conditionPages";
import { comparisonRows, consultOffer, treatmentSteps } from "@/data/conversionContent";
import { blogsForCondition, KNEE_PHOTOS, treatmentHref, treatmentsForCondition } from "@/data/conditionLinks";
import { innerByParent, innerForItem } from "@/data/innerConditions";
import { classicLandingPages } from "@/data/landingClassic";
import { AD_FLAGGED, adSafe, withoutFaqs, type AdFix } from "./adSafe";
import { heroChips, pageDoctors, treatmentPillars } from "./shoulder";
import { standardHeroStats, type LandingV2Record, type V2Chip, type V2Treatment } from "./record";

/**
 * Builds a condition's landing-page record from the copy its canonical page
 * already has in data/conditionPages.ts.
 *
 * ./shoulder.ts is the reference record and is written out by hand, because
 * the client supplied its copy and photographs for this design. No other
 * condition has that yet. So this takes every band from what the canonical
 * /{condition}/ page says today, and a condition's own file
 * (./knee-pain.ts and its siblings) adds only what differs: the rewrites that
 * take flagged words out, and the photographs that show its own body region.
 *
 * What is the same on every page comes from one place:
 *   - the treatment cards: the client's five pillars from ./shoulder.ts. Four
 *     were "The Alleviate Way" band of every canonical page's old layout, and
 *     every canonical page lists radiofrequency in its treatments.
 *   - the comparison table, the doctors, the awards.
 *
 * Every landing record goes through `adSafe` before it leaves this file. See
 * ./adSafe.ts for what that refuses.
 *
 * The same build has an organic mode, `buildHubV2`, for the indexed hub page
 * at /{condition}/. Only the /lp* pages must be ad-safe. A hub page is not an
 * ad page, so nothing is taken out or reworded: it keeps the canonical copy
 * word for word, its "Best ..." headings included, shows the page's own
 * treatments by name in place of the five pillars, and links to the inner
 * condition pages, the treatment pages and the blog posts the hub has always
 * linked to.
 */

/**
 * What one condition adds to the shared build.
 */
export type V2Overrides = {
  /** Rewrites that take a flagged word out of this condition's own copy. */
  fixes: AdFix[];
  /**
   * object-position of the hero banner in the desktop box. The banners are
   * 2.4:1 and the box shows about a third of the width, so this says which
   * third: the one with the painful joint in it.
   */
  heroDesktopClass?: string;
  /** The same for the phone box, which shows about a quarter of the width. */
  heroPhoneClass?: string;
  /**
   * The hero photographs, once the client has sent this page its own. It
   * takes the place of the shared banner and of the two classes above.
   */
  heroPhoto?: LandingV2Record["hero"]["photo"];
  /**
   * Photographs for the treatment cards, by card title. Only a frame that
   * shows THIS page's body region. If a card is left with none, the whole
   * row is drawn as text cards (see `V2Treatment.img`).
   * Square, 800px. With `alt`, the card says what the frame shows; a bare
   * path is read out as the card's title.
   */
  treatmentImgs?: Record<string, string | { img: string; alt: string }>;
  /**
   * Pictures for the condition cards, by card name. Only on this landing
   * page: the canonical page keeps its own.
   */
  conditionImgs?: Record<string, string>;
  /**
   * FAQs to leave out, by their exact question. For an answer that taking the
   * flagged words out would change the meaning of: see `withoutFaqs` in
   * ./adSafe.ts. Say why beside each one.
   */
  dropFaqs?: string[];
  /**
   * The hero's two lines, in the shoulder page's form: the symptom as a
   * question, then the condition. A hub page passes none and keeps its SEO
   * heading.
   */
  headline?: Headline;
};

/** A hook in azure and a promise in teal. See `hero.h1Lead` in ./record.ts. */
export type Headline = { h1Lead: string; h1Accent: string };

/** Sentences that several conditions carry word for word. */
const SHARED_FIXES: AdFix[] = [
  // The first "why us" point of every condition except shoulder.
  [
    "Evidence-based regenerative medicine, physical therapy, and guided injections - no surgery.",
    "Evidence-based physical therapy and guided injections - no surgery.",
  ],
  // The first two FAQ answers of the knee and back pages.
  [
    "such as regenerative injections, physiotherapy, and image-guided procedures",
    "such as physiotherapy and image-guided procedures",
  ],
  ["nerve blocks, PRP therapy, prolotherapy, radiofrequency ablation", "nerve blocks, radiofrequency ablation"],
];

/**
 * The treatment cards whose photograph shows no body region: a body
 * composition check, a consulting room, the C-arm. They are right on every
 * page. Every other pillar's photograph is of a shoulder, so a page gets it
 * only from its own `treatmentImgs`, or else from `DEFAULT_PHOTOS`. Named by
 * what is safe to keep: a pillar renamed in ./shoulder.ts loses its photograph
 * here, it does not put a shoulder on a knee page.
 */
const REGION_FREE_PILLARS = new Set(["Nutrition", "Clinical psychology", "Radiofrequency ablation"]);

/**
 * The injections card on a page without its own photograph. The shoulder
 * pillar's fluoroscopy frames show a shoulder joint, so they stay on the
 * shoulder page. This one is real, from the Sadashivanagar shoot: the NMC
 * guidelines of 6 Oct 2026 ban AI-generated promotional images (clause 7.2),
 * which is what each page had here before.
 */
const INJECTIONS_PHOTO = {
  img: "/images/clinic/ultrasound-guided-injection-square.webp",
  alt: "A doctor holding an ultrasound probe on a patient, with the scan on the machine beside her",
};

/**
 * The physiotherapy card on a page without its own photograph: the
 * physiotherapist in her room, with no patient, so no body region. Real, from
 * the Sadashivanagar shoot, as INJECTIONS_PHOTO is. The shoot has physiotherapy
 * of the knee, hip, back and shoulder only, so the neck, elbow, hand, foot and
 * headache pages take this one.
 */
const PHYSIO_PHOTO = {
  img: "/images/clinic/physiotherapy-room-square.webp",
  alt: "A physiotherapist seated in the physiotherapy room beside two treatment couches",
};

/** A card's photograph when the page names none of its own. */
const DEFAULT_PHOTOS: Record<string, { img: string; alt: string }> = {
  "Image-guided injections": INJECTIONS_PHOTO,
  Physiotherapy: PHYSIO_PHOTO,
};

/** Where the painful joint sits in most of the hero banners. */
const HERO_DESKTOP_CLASS = "object-[84%_50%]";
const HERO_PHONE_CLASS = "object-[79%_50%]";

/**
 * The hero cards of a page whose first consultation has no ultrasound scan.
 *
 * The shoulder cards promise "Ultrasound scanning" and a consultation
 * with the "scan included". Back and neck pain are not assessed on
 * ultrasound, and their canonical pages say so (`spineConsultOffer` in
 * data/conditionPages.ts). These two cards say what that offer says instead.
 */
const noScanChips: V2Chip[] = [
  {
    title: "Full spine assessment",
    // Short on purpose: a longer line wraps on a phone and the three cards
    // then cover the photograph.
    text: heroChips[0].text,
    // The clipboard of "Accurate Diagnosis" on the canonical page.
    icon: treatmentSteps[0].icon,
  },
  { ...heroChips[1], text: "With a specialist" },
  heroChips[2],
];

/** "in Bangalore" stays together: left to wrap, the city stranded alone on a line. */
const bindCity = (s: string) => s.replace(/ in (\S+)$/, " in\u00A0$1");

/**
 * The page's h1 today, in the hero's two lines.
 *
 * `hero.h1` is the heading the /lp/{condition}/ page already has, e.g.
 * "Non-Surgical Knee Pain Treatment in Bangalore". The hero sets a hook in
 * azure and a promise in teal; with no client copy for either, the same
 * words are cut at "Treatment": the condition leads, the rest follows. On an
 * ad page a leading "Best" goes: it is a claim Google Ads flags. A hub page
 * (`organic`) keeps its heading word for word.
 */
function splitH1(h1: string, organic: boolean) {
  const text = organic ? h1 : h1.replace(/^Best /, "");
  const cut = text.indexOf(" Treatment");
  if (cut < 0) throw new Error(`landingV2: no "Treatment" to split the heading at: "${h1}"`);
  return {
    h1Lead: text.slice(0, cut),
    h1Accent: bindCity(text.slice(cut + 1)),
  };
}

type HeroPhoto = LandingV2Record["hero"]["photo"];

/**
 * The `book_completed` page bucket of every form on a hub page until now: the
 * default of components/ui/useBookingLead. The hub's callback bar keeps it, so
 * the reports on hub leads do not split in two on the day the layout changes.
 */
const HUB_FORM_PAGE = "condition";

/**
 * The pillar whose icon a hub treatment takes, by the treatment's `label` in
 * data/conditionPages.ts. A label not listed here is an injection: the syringe.
 */
const PILLAR_ICON_OF: Record<string, string> = {
  Radiofrequency: "Radiofrequency ablation",
  Physiotherapy: "Physiotherapy",
  // "Nutrition, exercise, and stress management": the apple.
  "Lifestyle Changes": "Nutrition",
};
const INJECTION_PILLAR = "Image-guided injections";

function pillarIcon(label: string) {
  const title = PILLAR_ICON_OF[label] ?? INJECTION_PILLAR;
  const pillar = treatmentPillars.find((p) => p.title === title);
  if (!pillar) throw new Error(`landingV2: no treatment pillar is called "${title}"`);
  return pillar.icon;
}

/**
 * A hub page's treatment cards: the canonical page's own treatments, by name,
 * each linked to its treatment page where it has one.
 */
function hubTreatments(data: ConditionPage): V2Treatment[] {
  return data.approach.treatments.map((t) => {
    const page = treatmentsForCondition([t])[0];
    const kneeOnly = data.slug !== "knee-pain" && !!t.img && KNEE_PHOTOS.has(t.img);
    return {
      title: t.title,
      text: t.text,
      icon: pillarIcon(t.label),
      img: kneeOnly ? undefined : t.img,
      // These are 3:2 or wider, not shot square for this row: cropped.
      cover: true,
      href: page && treatmentHref(page),
    };
  });
}

/**
 * The bands only a hub page has, and the bands it fills from other fields
 * than an ad page does.
 */
function hubBands(data: ConditionPage): Partial<LandingV2Record> {
  // "Chronic Pain" already ends in the word: the old layout printed "Chronic Pain Pain".
  const pain = /pain$/i.test(data.shortLabel) ? data.shortLabel : `${data.shortLabel} Pain`;
  const inner = innerByParent(data.slug);
  const cards = data.conditions.items.map(({ name, img, desc }) => {
    const page = innerForItem(data.slug, { name, img });
    return { name, img, desc, href: page && `/${page.parent}/${page.slug}/` };
  });
  const linked = new Set(cards.map((c) => c.href));

  return {
    hub: true,
    callbackPage: HUB_FORM_PAGE,
    faqJsonLd: true,
    // The hub's "Understanding ... Anatomy" explainer, word for word, with
    // its labelled diagram. The alt text is the one the old layout gave it.
    anatomy: {
      eyebrow: data.anatomy.eyebrow,
      title: data.anatomy.h2,
      // The short points where the page has them, as the old layout chose.
      ...(data.anatomy.bullets?.length ? { bullets: data.anatomy.bullets } : { paragraphs: data.anatomy.paragraphs }),
      img: data.anatomy.img,
      alt: `${data.breadcrumb} anatomy diagram`,
    },
    // The heading, the kicker and the intro of the hub's old static list.
    symptoms: {
      eyebrow: "Do These Sound Familiar?",
      title: `Common ${pain} Symptoms`,
      intro: "If you recognise any of these, you're not alone - and in most cases it can be treated without surgery.",
      items: data.symptoms,
      // The line of the hub's old call-to-action strip under the anatomy band.
      resultLead: `Not sure what's causing your ${pain.toLowerCase()}? A specialist can tell you in one visit.`,
    },
    consult: data.consultOffer ?? consultOffer,
    treatments: { title: data.approach.h2, items: hubTreatments(data) },
    conditions: {
      // The hub's own heading, word for word. Only the ad pages reword it.
      title: `${data.conditions.limeLead}${data.conditions.restHeading}`,
      intro: data.conditions.intro,
      items: cards,
      // A card links by its name, and some inner pages have no card of the
      // same name. They are listed under the cards.
      more: inner
        .map((c) => ({ name: c.name, href: `/${c.parent}/${c.slug}/` }))
        .filter((c) => !linked.has(c.href)),
    },
    reading: blogsForCondition(data.slug).map((b) => ({
      name: b.title,
      href: `/blog/${b.slug}/`,
      img: b.heroImg,
      category: b.category,
    })),
  };
}

/**
 * One condition's record, before the ad filter. `hubPhoto` makes it the hub
 * page's: no clip and no question is left out for naming a treatment, and the
 * hub's own bands are added.
 */
function build(data: ConditionPage, o: Omit<V2Overrides, "fixes">, hubPhoto?: HeroPhoto): LandingV2Record {
  const organic = !!hubPhoto;
  /** "knee", "hand & wrist": for the headings that name the condition. */
  const label = data.shortLabel.toLowerCase();
  const lanes = conditionLanes[data.slug];
  const banner = `/images/hero-${data.slug}.webp`;

  const scanIncluded = (data.consultOffer ?? consultOffer).points.some((p) => /ultrasound/i.test(p));

  const treatments = treatmentPillars.map(({ img, cover, note: _shoulderCaption, ...pillar }) => {
    // The page's own frame first, on any card: the client's knee set has a
    // knee patient at the nutrition and psychology desks too.
    const own = o.treatmentImgs?.[pillar.title] ?? DEFAULT_PHOTOS[pillar.title];
    // `cover`: a frame that is not square is cropped to the card, not boxed.
    if (own) return { ...pillar, ...(typeof own === "string" ? { img: own } : own), cover: true };
    return REGION_FREE_PILLARS.has(pillar.title) ? { ...pillar, img, cover } : pillar;
  });
  const unknownImg = Object.keys(o.treatmentImgs ?? {}).find((t) => !treatmentPillars.some((p) => p.title === t));
  if (unknownImg) throw new Error(`landingV2 "${data.slug}": no treatment card is called "${unknownImg}"`);
  const unknownCond = Object.keys(o.conditionImgs ?? {}).find((n) => !data.conditions.items.some((c) => c.name === n));
  if (unknownCond) throw new Error(`landingV2 "${data.slug}": no condition card is called "${unknownCond}"`);

  return {
    lanes,
    concernDefault: data.concernDefault,

    hero: {
      eyebrow: data.hero.eyebrow,
      ...(o.headline ?? splitH1(data.hero.h1, organic)),
      sub: data.hero.subhead,
      // A hub page is handed its landing record's photograph, which is
      // already the page's own `heroPhoto` where it has one.
      photo: hubPhoto ?? o.heroPhoto ?? {
        // One banner for both widths: the clinic's per-condition set, the
        // joint lit on the right. No portrait crop exists for these yet.
        desktop: banner,
        desktopClass: o.heroDesktopClass ?? HERO_DESKTOP_CLASS,
        phone: banner,
        phoneClass: o.heroPhoneClass ?? HERO_PHONE_CLASS,
        alt: `Non-surgical treatment for ${data.breadcrumb.toLowerCase()} at Alleviate Pain Clinic`,
      },
      chips: scanIncluded ? heroChips : noScanChips,
      stats: standardHeroStats(),
    },

    // The canonical page's "How we're different" cards. One sentence each,
    // which is what this strip holds.
    whyUs: data.diffs.items,
    // The page's own tracking key, so the lead says which page sent it.
    callbackPage: lanes.page,
    treatments: { title: data.approach.h2, items: treatments },
    conditions: {
      // The last two words stay together: "hand & wrist" and "chronic pain"
      // make the heading two lines, and "condition" sat alone on the second.
      title: `Find your specific ${label}\u00A0condition`,
      intro: data.conditions.intro,
      // No `signs`: the canonical page has a description per condition and no
      // symptom list. The card shows the description alone.
      items: data.conditions.items.map(({ name, img, desc }) => ({ name, img: o.conditionImgs?.[name] ?? img, desc })),
    },
    diagnosis: { title: data.diagnosis.h2, steps: data.diagnosis.steps },
    comparison: comparisonRows,
    warnings: { title: data.warnings.h2, items: data.warnings.items },
    doctors: pageDoctors,
    awards: true,
    // On an ad page a question that is itself about a flagged treatment goes whole.
    faqs: organic ? data.faqs : withoutFaqs(data.slug, data.faqs, o.dropFaqs).filter((f) => !AD_FLAGGED.test(f.q)),
    // Not emitted: an ad landing page is noindex and repeats the canonical page's questions.
    faqJsonLd: false,
    closing: { sub: data.cta.subhead },
    ...(organic ? hubBands(data) : {}),
  };
}

/** A condition's ad landing page, at /lp/{condition}/. Refused if a flagged word is left in it. */
export function buildLandingV2(data: ConditionPage, o: V2Overrides): LandingV2Record {
  return adSafe(data.slug, build(data, o), o.fixes, SHARED_FIXES);
}

/**
 * A condition's hub page, at /{condition}/: the same design with the canonical
 * copy untouched. `photo` is the hero photograph of the condition's landing
 * record, which already holds the crop that suits it. The video rail keeps
 * every patient clip the canonical page plays (see `clips` in `build`).
 */
export function buildHubV2(data: ConditionPage, photo: HeroPhoto): LandingV2Record {
  return build(data, {}, photo);
}

/**
 * A record for one of the three campaign routes the ads already point at:
 * /lp-knee-pain/, /lp-back-pain/, /lp-shoulder-and-neck-pain/.
 *
 * The body is a condition's record. What the route keeps is its own: its
 * tracking `lanes`, and the subhead it has today, which is the WordPress
 * original's in data/landingClassic.ts. The headline is the body's, in the
 * shoulder page's form, unless `headline` names one. The page title stays
 * the WordPress heading.
 */
export function campaignRecord(
  base: LandingV2Record,
  {
    classicKey,
    lanes,
    eyebrow = base.hero.eyebrow,
    headline = base.hero,
    ...rest
  }: {
    /** Key into `classicLandingPages`. */
    classicKey: string;
    lanes: LaneConfig;
    eyebrow?: string;
    headline?: Headline;
  } & Partial<LandingV2Record>,
): LandingV2Record {
  const { sub } = classicLandingPages[classicKey].hero;
  const { h1Lead, h1Accent } = headline;
  return adSafe(
    lanes.page,
    {
      ...base,
      ...rest,
      lanes,
      callbackPage: lanes.page,
      hero: { ...base.hero, eyebrow, h1Lead, h1Accent, sub },
    },
    [],
  );
}
