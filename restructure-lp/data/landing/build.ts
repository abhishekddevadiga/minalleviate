import { conditionLanes, type LaneConfig } from "@/restructure-lp/data/conversion";
import type { ConditionPage, DiagnosisStep } from "@/restructure-lp/data/conditionPages";
import { comparisonRows, CONSULT_INCLUDES, consultOffer, treatmentSteps, UNCONFIRMED_THERAPY_LABELS } from "@/restructure-lp/data/conversionContent";
import { blogsForCondition, KNEE_PHOTOS, treatmentHref, treatmentsForCondition } from "@/restructure-lp/data/conditionLinks";
import { innerByParent, innerForItem } from "@/restructure-lp/data/innerConditions";
import { classicLandingPages } from "@/restructure-lp/data/landingClassic";
import { AD_FLAGGED, adSafe, adSafeVideos, withoutFaqs, type AdFix } from "./adSafe";
import { heroChips, pageDoctors, treatmentPillars } from "./shoulder-pain";
import { standardHeroStats, type LandingRecord, type LandingChip, type LandingTreatment } from "./record";

/**
 * Builds a condition's landing-page record from the copy its canonical page
 * already has in data/conditionPages.ts.
 *
 * ./shoulder-pain.ts is the reference record and is written out by hand, because
 * the client supplied its copy and photographs for this design. No other
 * condition has that yet. So this takes every band from what the canonical
 * /{condition}/ page says today, and a condition's own file
 * (./knee-pain.ts and its siblings) adds only what differs: the rewrites that
 * take flagged words out, and the photographs that show its own body region.
 *
 * What is the same on every page comes from one place:
 *   - the treatment cards: the client's five pillars from ./shoulder-pain.ts. Four
 *     were "The Alleviate Way" band of every canonical page's old layout, and
 *     every canonical page lists radiofrequency in its treatments.
 *   - the comparison table, the doctors, the awards.
 *
 * Every landing record goes through `adSafe` before it leaves this file. See
 * ./adSafe.ts for what that refuses.
 *
 * The same build has an organic mode, `buildHubRecord`, for the indexed hub page
 * at /{condition}/. Only the /lp* pages must be ad-safe. A hub page is not an
 * ad page, so nothing is taken out for the ad policy: it keeps the canonical
 * copy word for word, shows the page's own treatments by name in place of the
 * five pillars, and links to the inner condition pages, the treatment pages
 * and the blog posts the hub has always linked to. It has no comparison
 * table: see `comparisonRows` in data/conversionContent.ts.
 */

/**
 * What one condition adds to the shared build.
 */
export type LandingOverrides = {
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
  heroPhoto?: LandingRecord["hero"]["photo"];
  /**
   * Photographs for the treatment cards, by card title. Only a frame that
   * shows THIS page's body region. If a card is left with none, the whole
   * row is drawn as text cards (see `LandingTreatment.img`).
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
   * Photographs for the "first visit" steps, by step title, in place of the
   * shared ones (STEP_ART in components/sections/DiagnosisSteps.tsx). Only a
   * frame that shows THIS page's body region. Square, 800px.
   */
  stepPhotos?: Record<string, NonNullable<DiagnosisStep["photo"]>>;
  /**
   * The "Ultrasound scanning" slide of the first consultation, in place of
   * the shared foot scan (CONSULT_INCLUDES). Only a frame of THIS page's body
   * region. Square.
   */
  scanPhoto?: { img: string; alt: string };
  /** The "Diagnosis and treatment recommendations" slide, same rule as `scanPhoto`. */
  diagnosisPhoto?: { img: string; alt: string };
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
 * The treatment cards whose photograph shows no body region: the body
 * composition analyser, a talk across a desk, the C-arm. They are right on every
 * page. Every other pillar's photograph is of a shoulder, so a page gets it
 * only from its own `treatmentImgs`, or else from `DEFAULT_PHOTOS`. Named by
 * what is safe to keep: a pillar renamed in ./shoulder-pain.ts loses its photograph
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
const noScanChips: LandingChip[] = [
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
  if (cut < 0) throw new Error(`landing: no "Treatment" to split the heading at: "${h1}"`);
  return {
    h1Lead: text.slice(0, cut),
    h1Accent: bindCity(text.slice(cut + 1)),
  };
}

type HeroPhoto = LandingRecord["hero"]["photo"];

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
  if (!pillar) throw new Error(`landing: no treatment pillar is called "${title}"`);
  return pillar.icon;
}

/**
 * A hub page's treatment cards: the canonical page's own treatments, by name,
 * each linked to its treatment page where it has one.
 */
function hubTreatments(data: ConditionPage): LandingTreatment[] {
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
      unconfirmed: UNCONFIRMED_THERAPY_LABELS.has(t.label) || undefined,
    };
  });
}

/**
 * The bands only a hub page has, and the bands it fills from other fields
 * than an ad page does.
 */
function hubBands(data: ConditionPage): Partial<LandingRecord> {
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
      // No "in most cases it can be treated without surgery": a promise of
      // an outcome (NMC clause 8.1(vi)).
      intro: "If you recognise any of these, you're not alone.",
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
 * [hub text now, the text the ad page runs today]. The NMC review of 15 Oct
 * 2026 rewrote these lines in data/conditionPages.ts for the hub pages. The
 * /lp* pages keep the copy they run with until the client approves their NMC
 * changes (rules: N43, N44), so the ad build puts the old line back.
 * REVIEW: drop this list when the client approves the landing-page copy.
 */
const LP_KEEPS: [now: string, lp: string][] = [
  ["Multidisciplinary Team", "Expert Team"],
  ["Pain doctors, physiotherapists and other specialists who work together on your care.", "A multidisciplinary team dedicated to compassionate, effective care."],
  ["Thorough assessments to find the source of your", "Thorough assessments to identify the true root cause of your"],
  ["Your doctor will tell you what to expect after your procedure.", "Many patients resume normal activities within days, with progressive improvement over the following weeks."],
];
const lpKeep = (s: string) => LP_KEEPS.reduce((t, [now, lp]) => t.split(now).join(lp), s);

/**
 * One condition's record, before the ad filter. `hubPhoto` makes it the hub
 * page's: no clip and no question is left out for naming a treatment, and the
 * hub's own bands are added.
 */
/**
 * Shorter condition card text for the ad pages, by card name (23 Oct 2026).
 * The same facts and treatments as the page copy, in fewer words, so a card
 * reads at a glance. Only cards of more than 20 words are here, now at most 20.
 * tests/lp-v2.spec.ts fails on a name that no card has.
 */
export const LP_CARD_TEXT: Record<string, string> = {
  "Low Back Pain": "Often from muscle or disc strain or poor posture. We find the cause and treat it without surgery.",
  "Tail Bone Pain": "Coccydynia, often from injury, long sitting or childbirth. Treated with guided injections, manual therapy and posture work.",
  "Sacroiliac Joint Dysfunction": "An unstable or inflamed SI joint: lower back, hip or leg pain. Treated with joint injections and physiotherapy.",
  "Piriformis Syndrome": "The piriformis muscle presses on the sciatic nerve: buttock and leg pain. Treated with trigger point therapy, stretches and injections.",
  Spondylolisthesis: "A vertebra slips forward and presses on nerves. Treated with core strengthening, bracing and minimally invasive care.",
  "Spinal Stenosis": "A narrowed spinal canal squeezes the spinal cord: numbness, weakness, difficulty walking. Treated with physiotherapy, injections and radiofrequency.",
  Scoliosis: "A sideways curve of the spine, with pain and muscle fatigue. Treated with posture correction, guided procedures and physiotherapy.",
  "Herniated Discs": "A slipped disc irritates nerves, often causing sciatica. Treated with epidural injections, nerve blocks and rehab.",
  "Myofascial Pain Syndrome": "Muscle trigger points that refer pain, mostly to the lower back. Treated with dry needling, ultrasound and myofascial release.",
  "Lumbar Radiculopathy": "Sciatica: an irritated lower-spine nerve sends pain down the leg. Treated with epidurals, nerve root blocks and rehab.",
  Kyphosis: "A strong forward curve of the upper spine, common in older people. Treated with braces and physiotherapy.",
  "Cervical Radiculopathy": "A pinched neck nerve sends pain, tingling or weakness into the arm. Treated with guided epidurals and physiotherapy.",
  "Cervical Facet Joint Syndrome": "Inflamed or worn neck joints: stiffness and a dull ache. Treated with facet injections, nerve blocks and radiofrequency.",
  "Neck Pain / Injury": "Strains, whiplash and disc problems, common in desk workers. Treated with physiotherapy, trigger point and facet injections.",
  "Tennis Elbow": "Overused forearm tendons: outer-elbow pain when you grip or lift. Treated with bracing and shockwave therapy.",
  "Golfer's Elbow": "Inflamed inner-elbow tendons, painful when you grip or move the wrist. Treated with activity changes and physiotherapy.",
  "Ulnar Nerve Entrapment": "A pinched elbow nerve: tingling, numbness or weakness in the hand. Confirmed with nerve studies, treated without surgery.",
  "Elbow Bursitis": "A swollen, tender tip of the elbow. Treated with ultrasound-guided drainage and anti-inflammatory care.",
  "Carpal Tunnel Syndrome": "A pinched wrist nerve: numbness, tingling and a weak thumb and fingers. Confirmed with nerve studies, treated without surgery.",
  "De Quervain's Tenosynovitis": "Swollen tendons at the thumb side of the wrist. Treated with physiotherapy, a thumb brace and guided injections.",
  "Wrist Tendinitis": "Inflamed wrist tendons from repeated strain, painful and swollen with movement. We build a personalised recovery plan for long-term relief.",
  "Hip Impingement": "The hip ball and socket pinch soft tissue: groin pain. Treated with activity changes, guided injections and rehab.",
  "Plantar Fasciitis": "Stabbing heel pain, worst at the first steps of the day. Treated with shockwave therapy, stretching and orthotics.",
  "Retrocalcaneal Bursitis": "An inflamed bursa behind the heel bone. Treated with guided injections and footwear changes.",
  Migraine: "One-sided throbbing with nausea and light sensitivity. Treated with preventive medicine, nerve blocks and neuromodulation.",
  "Trigeminal Neuralgia": "Sudden electric-shock face pain when you talk, chew or feel cold wind. If medicine fails, we offer guided radiofrequency.",
  "Cervicogenic Headache": "A headache that starts in the upper neck. We treat the neck with nerve blocks and radiofrequency.",
  Fibromyalgia: "Widespread pain, tiredness and poor sleep. Treated with exercise, medication, nutrition and pain psychology.",
  Osteoporosis: "Weak bones: back and hip pain, height loss, easy fractures. We work to strengthen bone, ease pain and prevent fractures.",
  "Chronic Chest Pain": "Non-cardiac chest pain from muscles, joints or rib nerves. Treated with nerve blocks once heart causes are ruled out.",
};

function build(data: ConditionPage, o: Omit<LandingOverrides, "fixes">, hubPhoto?: HeroPhoto): LandingRecord {
  const organic = !!hubPhoto;
  /** "knee", "hand & wrist": for the headings that name the condition. */
  const label = data.shortLabel.toLowerCase();
  const lanes = conditionLanes[data.slug];
  const banner = `/images/conditions/${data.slug}/hero.webp`;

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
  if (unknownImg) throw new Error(`landing "${data.slug}": no treatment card is called "${unknownImg}"`);
  const unknownCond = Object.keys(o.conditionImgs ?? {}).find((n) => !data.conditions.items.some((c) => c.name === n));
  if (unknownCond) throw new Error(`landing "${data.slug}": no condition card is called "${unknownCond}"`);
  const unknownStep = Object.keys(o.stepPhotos ?? {}).find((t) => !data.diagnosis.steps.some((s) => s.title === t));
  if (unknownStep) throw new Error(`landing "${data.slug}": no first-visit step is called "${unknownStep}"`);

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
    whyUs: organic ? data.diffs.items : data.diffs.items.map((d) => ({ ...d, title: lpKeep(d.title), text: lpKeep(d.text) })),
    // The page's own tracking key, so the lead says which page sent it.
    callbackPage: lanes.page,
    ...((o.scanPhoto || o.diagnosisPhoto) && {
      consultIncludes: CONSULT_INCLUDES.map((p) =>
        p.text === "Ultrasound scanning" ? { ...p, ...o.scanPhoto }
        : p.text === "Diagnosis and treatment recommendations" ? { ...p, ...o.diagnosisPhoto }
        : p,
      ),
    }),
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
    diagnosis: {
      title: data.diagnosis.h2,
      steps: data.diagnosis.steps.map((s) => (o.stepPhotos?.[s.title] ? { ...s, photo: o.stepPhotos[s.title] } : s)),
    },
    // The ad pages only (NMC audit N28).
    comparison: organic ? undefined : comparisonRows,
    warnings: { title: data.warnings.h2, items: data.warnings.items },
    doctors: pageDoctors,
    doctorVideos: organic ? undefined : adSafeVideos(data.doctorVideos),
    awards: true,
    // On an ad page a question that is itself about a flagged treatment goes whole.
    faqs: organic
      ? data.faqs
      : withoutFaqs(data.slug, data.faqs, o.dropFaqs)
          .filter((f) => !AD_FLAGGED.test(f.q))
          .map((f) => ({ ...f, a: lpKeep(f.a) })),
    // Not emitted: an ad landing page is noindex and repeats the canonical page's questions.
    faqJsonLd: false,
    closing: { sub: data.cta.subhead },
    ...(organic ? hubBands(data) : {}),
  };
}

/** A condition's ad landing page, at /lp/{condition}/. Refused if a flagged word is left in it. */
export function buildLandingRecord(data: ConditionPage, o: LandingOverrides): LandingRecord {
  const record = adSafe(data.slug, build(data, o), o.fixes, SHARED_FIXES);
  // The short card text goes in after the page's rewrites, which match the
  // long text. It gets the same check for flagged words.
  const flagged = Object.values(LP_CARD_TEXT).find((t) => AD_FLAGGED.test(t));
  if (flagged) throw new Error(`LP card text has a flagged word: ${flagged}`);
  const conditions = record.conditions && {
    ...record.conditions,
    items: record.conditions.items.map((c) => ({ ...c, desc: LP_CARD_TEXT[c.name] ?? c.desc })),
  };
  return { ...record, conditions };
}

/**
 * A condition's hub page, at /{condition}/: the same design with the canonical
 * copy untouched. `photo` is the hero photograph of the condition's landing
 * record, which already holds the crop that suits it.
 */
export function buildHubRecord(data: ConditionPage, photo: HeroPhoto): LandingRecord {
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
  base: LandingRecord,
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
  } & Partial<LandingRecord>,
): LandingRecord {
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
