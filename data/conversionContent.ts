// Shared persuasion content for condition pages (Playbook §2.2): how the
// treatment works in 3 steps, the non-surgical vs surgery comparison, and the
// first-consultation offer / risk reducer.

export type TreatmentStep = { n: string; title: string; body: string; icon: string };

export const treatmentSteps: TreatmentStep[] = [
  {
    n: "1",
    title: "Accurate Diagnosis",
    body: "A clinical exam plus ultrasound/imaging pinpoints the exact source of your pain - no guesswork.",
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
    body: "A personalised rehabilitation plan and regular follow-ups make sure your relief is real - and it lasts.",
    icon: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
  },
];

export type ComparisonRow = { label: string; nonSurgical: string; surgery: string };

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

export const consultOffer: ConsultOffer = {
  eyebrow: "Low-Risk First Step",
  title: "Your First Consultation",
  body:
    "A detailed first consultation with a pain specialist - including a physical examination, a complimentary ultrasound (USG) scan assessment, and a personalised non-surgical treatment plan you can start right away.",
  points: [
    "Free ultrasound (USG) scan assessment with every consultation",
    "15+ years of specialist experience",
    "30-45 minutes with a highly experienced specialist",
    "A clear, non-surgical treatment plan",
    "Transparent pricing discussed upfront - no surprises",
  ],
};
