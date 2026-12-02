// Shared persuasion content for condition pages (Playbook §2.2): how the
// treatment works in 3 steps, the non-surgical vs surgery comparison, and the
// first-consultation offer / risk reducer.

export type TreatmentStep = { n: string; title: string; body: string; icon: string };

export const treatmentSteps: TreatmentStep[] = [
  {
    n: "1",
    title: "Accurate Diagnosis",
    body: "A clinical exam plus ultrasound or other imaging to find the source of your pain.",
    // Clinical notes on a clipboard — reads as "assessment", not "search".
    icon: '<rect x="7" y="3" width="10" height="4" rx="1"/><path d="M17 5h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2"/><path d="M8 12h8M8 16h5"/>',
  },
  {
    n: "2",
    title: "Targeted Image-Guided Treatment",
    body: "PRP, prolotherapy, or a nerve block is placed precisely under image guidance - no surgery, minimal downtime.",
    // Syringe — the injection itself, instead of the old generic droplet.
    icon: '<path d="m18 2 4 4M17 7l3-3M14 4l6 6M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5"/><path d="m9 11 4 4M5 19l-3 3"/>',
  },
  {
    n: "3",
    title: "Guided Recovery",
    body: "A personalised rehabilitation plan and regular follow-ups.",
    icon: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
  },
];

export type ComparisonRow = { label: string; nonSurgical: string; surgery: string };

/**
 * The /lp* pages only. The site pages dropped this table: it compares the
 * clinic's care with surgery in its own favour, which the NMC guidelines of
 * 6 Oct 2026 bar (clause 8.3(ii)). The client asked to keep it on the landing
 * pages for now (NMC audit N28).
 */
export const comparisonRows: ComparisonRow[] = [
  { label: "Hospital stay", nonSurgical: "Same-day, walk-in walk-out", surgery: "Days in hospital" },
  { label: "Anaesthesia", nonSurgical: "Local or none", surgery: "General anaesthesia" },
  { label: "Recovery time", nonSurgical: "Days to a few weeks", surgery: "Weeks to months" },
  { label: "Risk profile", nonSurgical: "Minimal, non-surgical", surgery: "Surgical & anaesthetic risks" },
  { label: "Scarring", nonSurgical: "None", surgery: "Surgical scars" },
  { label: "Relative cost", nonSurgical: "A fraction of surgery", surgery: "High" },
];

export type ConsultOffer = {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
};

/**
 * The first consultation's fee and what it covers, as the client gave them on
 * the call whose notes reached us on 19 Oct 2026. NMC: a fee shown as it is,
 * with what it pays for, is the price transparency the guidelines ask for. No
 * "free", "complimentary" or "only" next to it (clause 8.1(x)).
 */
export const CONSULT_FEE = "₹800";
/**
 * What the fee covers, each with the clinic photograph the landing pages'
 * slideshow shows beside it (scripts/build-clinic-photos.mjs). Not the
 * treatment card photographs: the same picture twice on one page reads as
 * filler.
 */
export const CONSULT_INCLUDES: { text: string; img: string; alt: string }[] = [
  {
    text: "Clinical consultation",
    img: "/images/clinic/consultation-square.webp",
    alt: "A doctor talking with a patient across her desk",
  },
  {
    text: "Ultrasound scanning",
    img: "/images/clinic/ultrasound-scan-screen-square.webp",
    alt: "A doctor scanning a patient's foot, the ultrasound image on the screen beside her",
  },
  {
    text: "Body composition analysis",
    img: "/images/clinic/body-composition-chart-square.webp",
    alt: "A body composition report with weight, body fat, muscle and BMI, and the fat and muscle of each part of the body",
  },
  {
    text: "Body mass index (BMI) assessment",
    img: "/images/clinic/body-composition-arms-square.webp",
    alt: "A clinician guiding a patient's arms during a body measurement",
  },
  {
    text: "Diagnosis and treatment recommendations",
    img: "/images/clinic/spine-model-explained-square.webp",
    alt: "A doctor explaining a model of the spine at her desk",
  },
];

export const consultOffer: ConsultOffer = {
  eyebrow: "Your first consultation",
  title: "Your First Consultation",
  body:
    "A detailed first consultation with a pain specialist - including a physical examination, an ultrasound (USG) scan assessment, and a personalised non-surgical treatment plan you can start right away.",
  // No "free" or "complimentary" scan, no years of experience, no "highly
  // experienced": NMC clauses 8.1(x) and 8.1(iii). The fee is a placeholder
  // in components/sections/ConsultOffer.tsx until the client gives it.
  points: [
    "Ultrasound scan assessment",
    "30-45 minutes with a pain specialist",
    "A clear, non-surgical treatment plan",
    "Transparent pricing discussed upfront - no surprises",
  ],
};

/**
 * Therapies the doctors have not yet confirmed for promotion: PRP,
 * prolotherapy, adipose-derived and stem cell therapy, and ozone. The NMC
 * guidelines of 6 Oct 2026 bar the promotion of a treatment as effective
 * without evidence (clause 8.1(vi)). The pages and cards stay. The therapy
 * pages are noindex, and each page and card group that shows one of these
 * carries a review marker until the doctors decide (NMC audit N30).
 */
export const THERAPY_REVIEW = "Doctors to confirm this therapy before it is promoted";

/**
 * The therapies above, by their treatment page slug.
 *
 * Here and not in data/conditionLinks.ts: client components read these, and
 * that module pulls in the whole blog.
 */
export const UNCONFIRMED_THERAPY_PAGES = new Set([
  "regenerative-medicine-treatment",
  "platelet-rich-plasma-therapy",
  "prolotherapy",
  "stem-cell-therapy",
  "ozone",
]);

/**
 * The same therapies, by their card label on a hub (`approach.treatments` in
 * data/conditionPages.ts): PRP, prolotherapy, and adipose-derived cell therapy.
 */
export const UNCONFIRMED_THERAPY_LABELS = new Set([
  "Targeted / Image Guided Orthobiologics",
  "Prolotherapy",
  "Non-Surgical Image Guided Orthopaedics",
]);
