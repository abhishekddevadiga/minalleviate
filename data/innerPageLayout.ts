/**
 * Authored content for the re-laid-out inner pages.
 *
 * The client supplied a mockup for the disc-disease page and asked for its
 * LAYOUT on that page and on the caudal-injections one — the site's own design
 * system throughout, not the mockup's colours or typefaces.
 * components/redesign renders it; this file is what it renders.
 *
 * The fields live here rather than beside the pages because
 * data/innerConditions.ts and data/treatments.ts are both GENERATED from the
 * WordPress export and carry only prose, FAQs, videos and reviews. Hero
 * bullets, a symptom checklist and a numbered ladder are none of those, so a
 * generated file would lose them on the next migration run.
 *
 * Presence in this table is also the switch: a page listed here renders the new
 * layout, and every other sub-page keeps the article layout it has today.
 *
 * Nothing here invents clinical claims. Every bullet, step and symptom is the
 * page's own published copy, re-cut into the new layout's sections.
 */

import { type DiagnosisStep, type Treatment, type Warning } from "@/data/conditionPages";
import type { TreatmentStep } from "@/data/conversionContent";

export type InnerPageLayout = {
  /**
   * The condition hub this page borrows its shared sections from — the warning
   * signs, the treatment tabs, the patient videos and the pooled reviews. A
   * procedure page names one too: a caudal injection is a lumbar-spine
   * procedure, so the spine hub is the right source for it.
   */
  hubSlug: string;
  /** Preselected concern in the booking form and the popup. */
  concernDefault: string;
  hero: {
    eyebrow: string;
    h1: string;
    /** Benefit bullets. `**bold**` renders in the accent colour. */
    points: string[];
    /**
     * The photograph beside the hero copy, shown at 4:3. Not the old 2.4:1
     * banner: this layout sets the hero as two columns rather than text over a
     * full-bleed image, so the photo sits next to the copy, not behind it.
     */
    photo?: string;
  };
  /** Self-qualification checklist. On a procedure page this asks who it is for. */
  checklist: { eyebrow: string; h2: string; intro: string; items: string[] };
  /**
   * The explainer beside the page's own diagram. `bullets` when the page needs
   * a skimmable summary; omit them and the page's own opening paragraphs are
   * used instead.
   */
  anatomy: { eyebrow: string; h2: string; bullets?: string[] };
  /**
   * The page's own long-form copy, kept in full — it is the substance of the
   * page and what it ranks on. `omitHeadings` drops the sections promoted into
   * a designed band above, so nothing is said twice; the source's own FAQ block
   * is dropped for us by withoutDuplicateFaqSection.
   */
  article: { eyebrow: string; h2: string; omitHeadings?: string[] };
  /** The numbered ladder: how we diagnose it, or how the procedure runs. */
  process: { eyebrow: string; h2: string; steps: DiagnosisStep[] };
  /**
   * Source FAQs to drop, by their exact question text, where the ladder above
   * already answers them. Removed from the accordion and the FAQPage data
   * alike — the generated file stays untouched.
   */
  omitFaqs?: string[];
  /** Falls back to the hub's warning signs. Omitted entirely with `false`. */
  warnings?: { h2: string; items: Warning[] } | false;
  /** Heading over the treatment tabs; the tabs themselves come from the hub. */
  approach: { h2: string; treatments?: Treatment[] };
  /**
   * Whose patient stories to show and what to call them. A sub-page's own
   * reviews are used when it has any; `hubSlug` pools its siblings' otherwise.
   */
  stories: { label: string };
  cta: { h2: string; subhead: string };
  treatmentSteps?: TreatmentStep[];
};

/**
 * The hero photograph both pages lead with — a specialist talking a patient
 * through a spine model. Both are spine pages, and this is the shot the
 * client's mockup used.
 */
const heroPhoto = "/wp-content/uploads/2025/09/male-doctor-explaining-spine-patient-1.webp";

/** Keyed by the page's URL path, without the surrounding slashes. */
export const innerPageLayouts: Record<string, InnerPageLayout> = {
  // ── Sub-condition: /back-and-spine-pain/degenerative-disc-disease/ ──────────
  "back-and-spine-pain/degenerative-disc-disease": {
    hubSlug: "back-and-spine-pain",
    concernDefault: "Back Pain",
    hero: {
      eyebrow: "SURGERY-FREE DISC CARE",
      h1: "Degenerative Disc Disease Treatment in Bangalore",
      points: [
        "Targeted care for **cervical and lumbar** disc degeneration",
        "Nerve blocks, PRP, prolotherapy and radiofrequency - **no surgery**",
        "Physiotherapy-led rehab so the relief **lasts**",
        "Seen by spine specialists across **5 Bangalore clinics**",
      ],
      photo: heroPhoto,
    },
    checklist: {
      eyebrow: "Do These Sound Familiar?",
      h2: "Common Degenerative Disc Symptoms",
      intro:
        "Disc pain rarely arrives like an injury. If you recognise any of these, it is worth having the source identified - and in most cases it can be treated without surgery.",
      items: [
        "A dull ache deep in the back that keeps coming back",
        "Stiffness that sets in after sitting for long periods",
        "Pain that eases when you move, then returns",
        "Discomfort spreading toward the hips or legs",
        "Neck stiffness, or pain on turning your head",
        "Pain that worsens when bending or lifting",
        "Symptoms that have built slowly over months",
        "Relief when lying down, worse when sitting",
      ],
    },
    anatomy: {
      eyebrow: "The Basics",
      h2: "What Is Degenerative Disc Disease?",
      bullets: [
        "The spine is a stack of bones with soft discs cushioning every level - they absorb shock and allow movement.",
        "With time those discs lose water, becoming thinner and less flexible. That is disc degeneration.",
        "Cervical DDD affects the neck; lumbar DDD affects the lower back, and is the more common of the two.",
        "A worn disc can inflame, allow small unstable movements, and irritate the nerves running past it.",
        "It is a wear-related change rather than a disease - and it responds well to non-surgical care.",
      ],
    },
    article: {
      eyebrow: "In Depth",
      h2: "Degenerative disc disease, explained",
      // Promoted above: the definition is the "What Is" band, and the five
      // assessment steps are the numbered ladder. The source's own FAQ block
      // needs no entry — withoutDuplicateFaqSection already drops it.
      omitHeadings: [
        "What Is Degenerative Disc Disease?",
        "Clinical History",
        "Physical Exam",
        "Neurological Assessment",
        "Special Test",
        "Imaging Studies",
      ],
    },
    process: {
      eyebrow: "Our Process",
      h2: "How We Diagnose Degenerative Disc Disease",
      steps: [
        { num: "01", title: "Clinical History", text: "The doctor listens carefully. When the pain started, what makes it worse, and what makes it settle - these details guide the diagnosis." },
        { num: "02", title: "Physical Exam", text: "Movement is checked and posture observed. The way the spine responds to different positions gives useful clues." },
        { num: "03", title: "Neurological Assessment", text: "If the pain travels, nerve function is checked - which tells us whether nerves are involved." },
        { num: "04", title: "Special Tests", text: "Certain movements are used to bring out the discomfort, which helps narrow down the affected level." },
        { num: "05", title: "Imaging Studies", text: "Scans confirm what is happening inside the spine. They show disc changes and rule out other causes." },
      ],
    },
    approach: { h2: "Our Approach to Treating Degenerative Disc Disease" },
    stories: { label: "Back Pain" },
    cta: {
      h2: "Take the First Step Toward a Pain-Free Back",
      subhead: "Book a consultation with our spine specialists and find out what is driving your disc pain.",
    },
  },

  // ── Procedure: /non-surgical-injections-and-blocks/caudal-injections/ ───────
  "non-surgical-injections-and-blocks/caudal-injections": {
    // A caudal injection is delivered at the base of the lumbar spine for back
    // and leg pain, so the spine hub is what its shared sections should come
    // from — including the consultation offer that drops the free ultrasound,
    // which is not part of the spine pathway.
    hubSlug: "back-and-spine-pain",
    concernDefault: "Back Pain",
    hero: {
      eyebrow: "IMAGE-GUIDED PAIN RELIEF",
      h1: "Caudal Injections in Bangalore",
      points: [
        "Eases **lower back and leg pain** from sciatica, herniated discs and bone spurs",
        "Placed under **X-ray guidance**, into the lowest part of the epidural space",
        "Usually **under 15 minutes** - you go home the same day",
        "Relief that can last **several weeks to several months**",
      ],
      photo: heroPhoto,
    },
    checklist: {
      eyebrow: "Is This For You?",
      h2: "When a Caudal Injection Is Considered",
      intro:
        "A caudal injection is used when an irritated, inflamed nerve root is driving the pain. Your specialist confirms that first - these are the patterns that point to it.",
      items: [
        "Lower back pain that radiates down into the leg",
        "Sciatica that has not settled with medication or physiotherapy",
        "Pain traced to a herniated or damaged disc",
        "Leg pain from bone spurs narrowing the spinal canal",
        "Nerve-root pain that keeps coming back",
        "Pain that limits how long you can stand, walk or sit",
      ],
    },
    // No bullets: the source page opens with three paragraphs that explain the
    // procedure better than a summary of them would, so they are used here and
    // dropped from the article body rather than said twice.
    anatomy: { eyebrow: "The Basics", h2: "What Is a Caudal Injection?" },
    // Nothing renders here today: this page's only prose is the three opening
    // paragraphs, and those are the "What Is" band above. Declared anyway so
    // that if the source page ever gains subheadings they are published rather
    // than silently dropped.
    article: { eyebrow: "In Depth", h2: "About the procedure" },
    process: {
      eyebrow: "The Procedure",
      h2: "What Happens During a Caudal Injection",
      steps: [
        { num: "01", title: "Local Anaesthetic", text: "The doctor numbs an area of skin on your lower back, just above your buttocks. Intravenous medication to help you relax is given first." },
        { num: "02", title: "Needle Placement", text: "Guided by X-ray, a thin needle is inserted into your back just above the tailbone, while you lie on your abdomen." },
        { num: "03", title: "Contrast Check", text: "Dye is injected to confirm the medication will be delivered into the caudal space, and nowhere else." },
        { num: "04", title: "The Medication", text: "The medicine is delivered and spreads through the epidural and caudal spaces, reducing nerve inflammation and pain." },
        { num: "05", title: "Home the Same Day", text: "The procedure usually takes less than 15 minutes, and you go home the same day." },
      ],
    },
    // A procedure page has no "when to see a doctor" of its own: the page is
    // already the answer to that question, and the spine hub's red flags belong
    // on the condition page a patient reaches this one from.
    warnings: false,
    // The source's first "FAQ" is not a question — it is the procedure written
    // out as a lead-in and four bullets, which is exactly what the ladder above
    // now says. Kept once, there.
    omitFaqs: [
      "The doctor will numb an area of skin on your lower back, just above your buttocks, with a local anesthetic. Then, guided by an x-ray, he or she will:",
    ],
    approach: { h2: "Other Injections & Blocks We Offer" },
    stories: { label: "Back Pain" },
    cta: {
      h2: "Find Out if a Caudal Injection Is Right for You",
      subhead: "Book a consultation and our specialists will assess your case and talk you through the options.",
    },
  },
};

/** The hub-style layout for a sub-page, if it has been given one. */
export function layoutFor(parent: string, slug: string): InnerPageLayout | undefined {
  return innerPageLayouts[`${parent}/${slug}`];
}
