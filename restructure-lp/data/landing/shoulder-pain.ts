import { conditionLanes } from "@/restructure-lp/data/conversion";
import { shoulder } from "@/restructure-lp/data/conditionPages";
import { comparisonRows, CONSULT_INCLUDES } from "@/restructure-lp/data/conversionContent";
import { doctors } from "@/restructure-lp/data/doctors";
import { AD_FLAGGED, adSafe, adSafeVideos, type AdFix } from "./adSafe";
import { RFA_PHOTO } from "./photos";
import { standardHeroStats, type LandingRecord, type LandingTreatment } from "./record";

/**
 * The shoulder page in the v2 design, at /lp-shoulder-v2/ — the first record,
 * and the one the template was cut from.
 *
 * Wherever the canonical /shoulder-pain/ page already says it, the words are
 * read from `shoulder` in data/conditionPages.ts (the diagnosis steps, the
 * warning signs, the FAQs, the closing line), so the two pages cannot drift
 * apart in content — only in layout. What is written out below is the copy
 * the client supplied for this design alone, each block with its reason.
 */
const data = shoulder;
/** "shoulder" — for the headings that name the condition mid-sentence. */
const label = data.shortLabel.toLowerCase();

/**
 * The phone hero's photograph — the client's frame, 1142x1377.
 *
 * It is a tighter crop than the creative it came from: the man fills about
 * four fifths of its width, where the creative's version sat in the right
 * half with the room open beside him. So rather than bleeding it across the
 * whole band and putting type on top of him, the band holds it to the right
 * and fades its left edge into white — which is the room the creative had,
 * reconstructed. Headline on white, photograph whole and untouched.
 */
const phoneHero = {
  src: "/images/landing/shoulder-pain/hero-phone.jpg",
  /**
   * Pushed right and up.
   *
   * Right is `object-position`: the box is 289x520 against a frame that
   * covers to 431x520, so there are 142px of horizontal slack to move him
   * in. 40% shows more of the frame's left, which carries him to the right.
   *
   * Up cannot be. Height is the binding dimension under object-cover here —
   * 520 against 520 — so the vertical slack is zero and `object-position`'s
   * second value does nothing at all. The lift is a transform instead, over
   * a frame scaled 8% so the shift has cover to move into rather than
   * dragging the picture's bottom edge into the band.
   */
  position: "object-[40%_center] scale-[1.08] -translate-y-[18px]",
};

/**
 * The six shoulder conditions, from the client's screens.
 *
 * `shoulder.conditions.items` carries three — frozen shoulder, rotator cuff,
 * labral tears — written as a paragraph each for the canonical page's grid.
 * The client's version names six and gives each one the symptoms a visitor
 * would recognise in themselves, which is the whole point of a section headed
 * "is this you?": someone scanning it is matching their own shoulder against
 * a list, not reading a description of a diagnosis.
 *
 * Page-local rather than added to data/conditionPages.ts, for the same reason
 * the FAQs below are. Three of these six would be new to /shoulder-pain/ too
 * and nobody asked for that page to change.
 *
 * `signs` is the client's wording verbatim; `desc` is the line under it on
 * their screen. The titles are theirs as well, which is why two of them are
 * longer than the tab that named them.
 *
 * Artwork is the client's second set (28 Oct 2026), one picture per
 * condition, square at 1254px. Each is cut at full width to the card's 720x580
 * box, with the cut moved down where the red pain spot sits low, so the spot
 * stays inside every card frame and no `pos` is needed.
 */
const conditions = [
  {
    name: "Frozen Shoulder",
    img: "/images/landing/shoulder-pain/cond-frozen-shoulder.webp",
    signs: [
      "Progressive loss of mobility, often gradual over weeks",
      "Pain that's worse at night",
      "Difficulty reaching behind your back",
    ],
    desc: "Also known as adhesive capsulitis. Early diagnosis is key to treating it effectively without surgery.",
  },
  {
    name: "Rotator Cuff Injury",
    img: "/images/landing/shoulder-pain/cond-rotator-cuff-injury.webp",
    signs: [
      "Pain when lifting or reaching overhead",
      "Weakness when lifting or carrying objects",
      "Pain from repetitive overhead activity or trauma",
    ],
    desc: "Tears or tendinitis from repetitive strain, trauma, or degeneration.",
  },
  {
    name: "Glenoid Labral Tear",
    img: "/images/landing/shoulder-pain/cond-glenoid-labral-tear.webp",
    signs: [
      "Clicking, catching, or a locking feeling",
      "Instability, especially after a dislocation",
      "Common in athletes or after trauma",
    ],
    desc: "The labrum stabilises the shoulder socket - tears cause instability and restricted motion.",
  },
  {
    name: "Shoulder Arthritis",
    img: "/images/landing/shoulder-pain/cond-shoulder-arthritis.webp",
    signs: [
      "A deep, aching pain that builds gradually over time",
      "Stiffness that worsens with activity",
      "Grinding or grating with movement",
    ],
    desc: "Wear of the cartilage in the shoulder joint - usually gradual, more common with age.",
  },
  {
    name: "Subacromial & Subdeltoid Bursitis",
    img: "/images/landing/shoulder-pain/cond-subacromial-bursitis.webp",
    signs: [
      "Pain with overhead reach or lifting",
      "Tenderness on the outer, upper shoulder",
      "Worse lying on the affected side",
    ],
    desc: "Inflammation of the cushioning bursa under the shoulder, often alongside rotator cuff irritation.",
  },
  {
    name: "AC Joint Arthritis",
    img: "/images/landing/shoulder-pain/cond-ac-joint-arthritis.webp",
    signs: [
      "A focused pain right at the top of the shoulder",
      "Worse reaching across your body",
      "Worse with overhead activity",
    ],
    desc: "Degeneration of the small joint where the collarbone meets the shoulder blade.",
  },
];

/**
 * What this page changes in the copy it reads from data/conditionPages.ts, so
 * that no Google Ads restricted treatment word is left on it.
 *
 * This page is where the ad clicks land, and Google Ads restricts PRP, cell
 * therapy, prolotherapy and "regenerative" under its unproven or experimental
 * treatments policy.
 *
 * Substituted here rather than edited in data/conditionPages.ts, because that
 * copy is also the canonical /shoulder-pain/ page's and nobody asked for it to
 * change there. They are `adSafe` fixes, as on every other landing record: a
 * phrase reworded upstream stops the build, it does not quietly stop applying.
 */
const fixes: AdFix[] = [
  // FAQ "What non-surgical treatments do you offer for the shoulder?". The
  // answer lists the three by name. The replacement names only treatments the
  // page shows elsewhere: nerve blocks and hydrodilatation are in the reviews,
  // radiofrequency ablation is a treatment card.
  [
    "PRP therapy, adipose-derived cell therapy, and prolotherapy",
    "nerve blocks, hydrodilatation, and radiofrequency ablation",
  ],
  // The next sentence of that answer is left out, not reworded. It says what
  // "these localised therapies" do, and it was written for the three the page
  // no longer names. Left in, it made their claim for other treatments.
  [
    " These localised therapies reduce inflammation, restore movement, and help avoid invasive surgery and long recovery periods.",
    "",
  ],
  // The conditions intro: the shared copy promises "modern regenerative treatments".
  ["modern regenerative treatments", "modern minimally invasive treatments"],
];

/**
 * Hero copy, from the client's marked-up screen rather than from
 * data/conditionPages.ts.
 *
 * `hero.h1` there is the SEO heading the canonical /shoulder-pain/ page ranks
 * on — "Best Shoulder Pain Treatment & Doctors in Bangalore". This page is
 * noindex and arrives by ad click, so it leads with the symptom the visitor
 * came in with instead. The subhead promises nothing the page does not go on
 * to describe. This subhead is also the page's meta description
 * (`lpDescription` in ./lpMeta.ts).
 */
const heroCopy = {
  eyebrow: "Shoulder pain treatment in Bengaluru",
  // "Your\u00A0Arm?" is bound: the hook is a few pixels too wide for the
  // column at every size worth setting it in, and left to wrap it stranded
  // "Arm?" alone on a line — the one word the question turns on.
  h1Lead: "Struggling to Lift Your\u00A0Arm?",
  h1Accent: "Shoulder Pain Relief Without Surgery.",
  sub: "Targeted, image-guided non-surgical treatments designed to reduce pain, improve movement and help you return to daily activities.",
};

/**
 * The cards that float over the hero photo.
 *
 * Each restates something the page says further down — image guidance under
 * ultrasound, a 30–45 minute appointment with the scan included, outpatient
 * with no hospital stay — so they are claims the clinic already makes rather
 * than new ones written for a hero. The reference's "45-minute procedures"
 * card is not among them: the 30–45 minutes the clinic quotes is the
 * consultation, not the procedure.
 */
export const heroChips = [
  {
    // No "free": NMC clause 8.1(x). See components/landing/LeadMagnetTicker.tsx.
    title: "Ultrasound scanning",
    text: "With every consultation",
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  },
  {
    title: "30–45 minute consultation",
    text: "With a specialist, scan included",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  },
  {
    title: "Outpatient care",
    text: "No hospital stay",
    icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
  },
];

/**
 * The four-up strip under the hero, from the client's screen.
 *
 * `shoulder.diffs` is the obvious source and is not used: its three items are
 * paragraph-length, written for the canonical page's card grid, and this row
 * is four short promises under an icon. Each one restates something the page
 * proves further down — same-day and outpatient in the comparison table,
 * image guidance in the treatment tabs, the return to daily movement in the
 * hero subhead.
 */
const whyUs = [
  {
    title: "Fast relief",
    text: "Same-day procedures, little to no downtime",
    icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
  },
  {
    title: "Image-guided precision",
    text: "Ultrasound-targeted, not blind, not guesswork",
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  },
  {
    title: "Stay mobile",
    text: "Get back to reaching, lifting and sleeping on your side",
    icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  },
  {
    title: "No hospital stay",
    text: "Same-day, walk-in walk-out treatment",
    icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-5h4v5"/>',
  },
];

/**
 * The five pillars of the treatment section, from the client's screens.
 *
 * They stand in for the eight tabs that used to sit above them: the tabs held
 * the same treatments one at a time behind a click, and the cards said it
 * again underneath. These are what a patient is actually choosing between,
 * and each line is the client's own.
 *
 * Physiotherapy, nutrition and psychology show the client's AI images again,
 * on the client's request of 28 Oct 2026. The NMC guidelines of 6 Oct 2026 ban
 * AI images in promotional material (clause 7.2). The injection and
 * radiofrequency cards are real.
 *
 * Every pillar also carries an icon, which rides in the corner of the panel
 * over its photograph — and stands in at display size for any pillar still
 * waiting for one, so a gap reads as a drawn card rather than a hole.
 *
 * Five of them, laid out 3 + 2 with the short row centred. Five across would
 * have taken each card from ~371px to ~213px, which this body copy will not
 * take. There was a sixth, "Regenerative medicine", removed because Google
 * Ads restricts that term under its unproven or experimental treatments
 * policy and this is an Ads landing page.
 */
export const treatmentPillars: LandingTreatment[] = [
  {
    title: "Image-guided injections",
    text: "Ultrasound- and X-ray-guided, so each injection reaches the exact source of pain. No guesswork.",
    // Four frames of a shoulder joint from the clinic's own C-arm, 2x2, as on
    // the old /lp/shoulder-pain/ page. The client approved these on 28 Oct 2026
    // ("use the previous shoulder X-ray guided image") and asked for them back
    // on 1 Nov 2026, after a knee injection photo replaced them.
    img: "/images/pillar-injections-fluoro.jpg",
    alt: "Four X-ray frames of a shoulder joint, taken on the clinic's C-arm during guided injections",
    // Syringe.
    icon: '<path d="m18 2 4 4M17 7l3-3M14 4l6 6M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5"/><path d="m9 11 4 4M5 19l-3 3"/>',
  },
  {
    title: "Physiotherapy",
    text: "Therapist-led rehab that restores strength and movement, so relief lasts beyond the procedure.",
    // A shoulder: her hand on the patient's shoulder as she balances on a
    // ball. Only this page and its campaign route show it (see ./build.ts).
    img: "/images/clinic/physiotherapy-shoulder-square.webp",
    alt: "A physiotherapist with a hand on a patient's shoulder as the patient sits on an exercise ball, arms crossed",
    // Figure mid-stride.
    icon: '<circle cx="13" cy="4" r="2"/><path d="m6 20 3.5-5 1.5-4 4 3 3 1"/><path d="m11 11-4 1-2 3"/>',
  },
  {
    title: "Nutrition",
    text: "Anti-inflammatory nutrition guidance that supports tissue healing and long-term joint health.",
    // A doctor consulting with a patient across a desk with a laptop.
    img: "/images/clinic/nutrition-consultation-square.webp",
    alt: "A doctor in a white coat consulting with a patient across a desk with a laptop",
    // Apple.
    icon: '<path d="M12 7c-1.5-1.5-4.5-2-6 0-1.8 2.4-1 7 1.5 10 1 1.2 2 1.6 3 1 .9-.5 2.1-.5 3 0 1 .6 2 .2 3-1 2.5-3 3.3-7.6 1.5-10-1.5-2-4.5-1.5-6 0Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  },
  {
    title: "Clinical psychology",
    text: "Chronic pain is physical and mental. Our psychologists help you break the pain-stress cycle.",
    // A conversation across the desk of a consulting room. No body region.
    img: "/images/clinic/consultation-talk-square.webp",
    alt: "A clinician talking with a patient across a desk in a consulting room",
    // Head in profile with a spark inside.
    icon: '<path d="M15 21v-2.5a5.5 5.5 0 0 0 3-4.9V12a6 6 0 1 0-12 0v1.5L4.5 16 6 16.8V19a2 2 0 0 0 2 2Z"/><path d="M12 9.5v3M12 15.5h.01"/>',
  },
  {
    title: "Radiofrequency ablation",
    text: "Heat from radio waves switches off the nerves carrying pain, for relief that lasts months at a time.",
    // Real, from the Sadashivanagar shoot: a doctor at the C-arm, the X-ray
    // that guides the probe. It shows no body region, so every page takes it.
    img: "/images/clinic/c-arm-guided-procedure-square.webp",
    alt: "A doctor in a lead apron working under a C-arm X-ray machine beside a draped patient",
    // Waves radiating from a point.
    icon: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 15.5a5 5 0 0 0 0-7"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 18.4a9 9 0 0 0 0-12.8"/>',
  },
];

// The condition pages' seven plus Dr. Sitara (doctors[7]): eight fill the
// grid 4 + 4. Local, because conditionDoctors feeds two other pages.
// Only what a doctor's card draws. A roster row also carries a bio and a list
// of interests, which name treatments an ad landing page must not; they were
// never on the page, and now they are not in the record either.
export const pageDoctors = doctors
  .slice(0, 8)
  .map(({ slug, name, quals, img, tile, registration }) => ({ slug, name, quals, img, tile, registration }));

export const shoulderRecord: LandingRecord = adSafe("lp-shoulder-v2", {
  lanes: conditionLanes[data.slug],
  concernDefault: data.concernDefault,

  hero: {
    ...heroCopy,
    photo: {
      // The client's wide shoulder photograph, cropped to its right-hand side,
      // where the man and the flare are — source x1034..1969 of 1969x799.
      //
      // Cropped as a file rather than framed with object-position. The original
      // is 2.46:1 and the hero box is 1.14:1, so covering it throws away more
      // than half the width and centres what is left on the empty consulting
      // room behind him. Cut to 1.17:1, near enough the box's own ratio that
      // nothing is thrown away twice.
      desktop: "/images/landing/shoulder-pain/hero-desktop.jpg",
      phone: phoneHero.src,
      phoneClass: phoneHero.position,
      // What the photograph shows. Phones draw the same file.
      alt: "A man holding his shoulder in pain, with the shoulder joint highlighted in red",
    },
    chips: heroChips,
    stats: standardHeroStats(),
  },

  whyUs,
  callbackPage: "lp_shoulder_v2",
  consultIncludes: CONSULT_INCLUDES.map((item) =>
    item.text === "Ultrasound scanning"
      ? {
          ...item,
          img: "/images/clinic/ultrasound-scanning-shoulder-square.webp",
          alt: "Physiotherapist performs ultrasound treatment on seated patient in clinic room",
        }
      : item,
  ),
  treatments: { title: data.approach.h2, items: treatmentPillars },
  conditions: {
    title: `Find your specific ${label} condition`,
    intro: data.conditions.intro,
    items: conditions,
  },
  diagnosis: {
    title: data.diagnosis.h2,
    // The shared examination photo shows a leg, which the client flagged on
    // this page (28 Oct 2026). Here the doctor examines a shoulder instead.
    steps: data.diagnosis.steps.map((s) =>
      s.title === "Physical Examination"
        ? {
            ...s,
            photo: {
              img: "/images/clinic/diagnosis-shoulder-exam-square.webp",
              alt: "A doctor examining the shoulder of a seated patient with an ultrasound probe",
            },
          }
        : s,
    ),
  },
  comparison: comparisonRows,
  warnings: { title: data.warnings.h2, items: data.warnings.items },
  doctors: pageDoctors,
  doctorVideos: adSafeVideos(shoulder.doctorVideos),
  awards: true,
  faqs: data.faqs,
  // Not emitted: this page is noindex and repeats /shoulder-pain/'s questions.
  faqJsonLd: false,
  closing: { sub: data.cta.subhead },
}, fixes);

/**
 * /lp/shoulder-pain-v2/ and its -treatment copy, with the client's own shoot
 * of 29 Oct 2026, asked for on 2 Nov 2026 for this page only. The shoulder
 * and neck page (./shoulder-and-neck-pain.ts) keeps the photos of
 * `shoulderRecord`. The source files are in "Landing Page Images", cut square
 * by hand (not scripts/build-clinic-photos.mjs, whose names they do not have).
 */
export const shoulderPainRecord: LandingRecord = {
  ...shoulderRecord,
  // The client's sheet of 25 Nov 2026 asked for a new RFA photo, for this page
  // (see ./photos.ts). The shoulder and neck page keeps the C-arm default.
  treatments: {
    ...shoulderRecord.treatments!,
    items: shoulderRecord.treatments!.items.map((t) => (t.title === "Radiofrequency ablation" ? { ...t, ...RFA_PHOTO } : t)),
  },
  // The injections card keeps the C-arm X-ray frames of `shoulderRecord`. The
  // client's photo of the injection with the probe on the shoulder is the
  // "Ultrasound scanning" slide instead.
  consultIncludes: shoulderRecord.consultIncludes!.map((item) =>
    item.text === "Diagnosis and treatment recommendations"
      ? {
          ...item,
          img: "/images/clinic/consult-shoulder-model-square.webp",
          alt: "A doctor showing a model of the shoulder joint to a patient across her desk",
        }
      : item.text === "Ultrasound scanning"
        ? {
            ...item,
            img: "/images/clinic/shoulder-injection-ultrasound-square.webp",
            alt: "A doctor holding an ultrasound probe on a patient's shoulder, with the syringe ready and the scan on the screen behind her",
          }
        : item,
  ),
  diagnosis: {
    ...shoulderRecord.diagnosis!,
    steps: shoulderRecord.diagnosis!.steps.map((s) =>
      s.title === "Neurological Assessment"
        ? {
            ...s,
            photo: {
              img: "/images/clinic/physiotherapy-overhead-stretch-square.webp",
              alt: "A physiotherapist showing a patient an overhead stretch with a hand weight",
            },
          }
        : s,
    ),
  },
};
