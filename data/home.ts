// Home-page content blocks. Icons are stored as raw inner-SVG path strings
// (Feather-style) and rendered through <PathIcon>.

// --- Conditions self-identification grid (10 cards) ---
// `dot` marks the affected body region on the silhouette icon; `ring` adds the
// dashed "whole body" ring used for Chronic Pain.
export type ConditionCard = {
  name: string;
  href: string;
  dot: { x: number; y: number };
  ring?: boolean;
};

export const conditionCards: ConditionCard[] = [
  { name: "Back Pain", href: "/back-and-spine-pain/", dot: { x: 12, y: 10 } },
  { name: "Neck Pain", href: "/neck-pain/", dot: { x: 12, y: 6 } },
  { name: "Shoulder Pain", href: "/shoulder-pain/", dot: { x: 14.2, y: 8.6 } },
  { name: "Knee Pain", href: "/knee-pain/", dot: { x: 13.8, y: 16.4 } },
  { name: "Elbow Pain", href: "/elbow-pain/", dot: { x: 16.4, y: 10.6 } },
  { name: "Hand & Wrist", href: "/hand-and-wrist-pain/", dot: { x: 7.6, y: 10.6 } },
  { name: "Hip Pain", href: "/hip-pain/", dot: { x: 12, y: 12.8 } },
  { name: "Foot & Ankle", href: "/foot-and-ankle-pain/", dot: { x: 15.5, y: 20 } },
  // Temple rather than dead-centre: on the head the marker would sit exactly
  // over the face circle and hide it, so the figure read as red-headed instead
  // of as a person with a headache.
  { name: "Headaches", href: "/headaches/", dot: { x: 13.5, y: 2.9 } },
  { name: "Chronic Pain", href: "/chronic-pain/", dot: { x: 12, y: 9.5 }, ring: true },
];

// --- Regenerative treatments (6 cards) ---
export type TreatmentCard = { title: string; body: string; icon: string; img: string };

export const treatmentCards: TreatmentCard[] = [
  {
    title: "Platelet-Rich Plasma",
    body: "A concentration of your own platelets that accelerates natural tissue repair and reduces inflammation.",
    icon: '<path d="M12 2s5 5.5 5 10a5 5 0 0 1-10 0c0-4.5 5-10 5-10z"/>',
    img: "/images/clinic/prp-centrifuge.webp",
  },
  {
    title: "Prolotherapy",
    body: "Regenerative injections that stimulate the body to strengthen and repair weak ligaments and tendons.",
    icon: '<path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"/><path d="M8 12h8M12 8v8"/>',
    img: "/images/treat-prolotherapy-new.webp",
  },
  {
    title: "Adipose-derived Cell Therapy",
    body: "Advanced cellular therapy that supports regeneration of damaged joints, cartilage, and soft tissue.",
    icon: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
    img: "/images/treat-adipose.png",
  },
  {
    title: "Nerve Blocks",
    body: "Targeted anaesthetic injected near a specific nerve to interrupt pain signals - immediate relief, and it pinpoints the source.",
    icon: '<path d="M4 12h4l2-5 3 10 2-5h5"/>',
    img: "/images/clinic/ultrasound-guided-procedure.webp",
  },
  {
    title: "Radiofrequency Ablation",
    body: "Heat from radio waves switches off the nerves carrying your pain signal, giving lasting relief from chronic pain.",
    icon: '<circle cx="12" cy="12" r="2.5"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>',
    img: "/images/clinic/c-arm-guided-procedure.webp",
  },
  {
    title: "Physiotherapy",
    body: "Customised exercise and manual therapy that restores movement, rebuilds strength, and helps prevent the pain returning.",
    icon: '<path d="M6.5 6.5h11M4 10h16M6.5 13.5h11"/><circle cx="12" cy="19" r="2"/>',
    img: "/images/treat-physiotherapy.png",
  },
];

// --- How It Works (4 numbered steps) ---
export type Step = { num: string; title: string; body: string; icon: string };

export const steps: Step[] = [
  {
    num: "01",
    title: "Book a Consultation",
    body: "Reach out and we'll schedule you at your nearest Bangalore clinic - often same week.",
    icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 15h.01M12 15h.01M16 15h.01"/>',
  },
  {
    num: "02",
    title: "Accurate Diagnosis",
    body: "A thorough clinical exam plus ultrasound/imaging to pinpoint the true root cause of your pain.",
    icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  },
  {
    num: "03",
    title: "Personalised Treatment",
    body: "A non-surgical plan built around you - PRP, prolotherapy, radiofrequency, physiotherapy and more.",
    icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>',
  },
  {
    num: "04",
    title: "Recovery & Follow-up",
    body: "Guided rehabilitation and regular check-ins so your relief is real - and it lasts.",
    icon: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
  },
];

// --- Why Patients Trust Us (3 cards) ---
export type TrustCard = { img: string; title: string; desc: string };

export const trustCards: TrustCard[] = [
  { img: "/images/clinic/knee-injection.webp", title: "Minimally Invasive", desc: "Precise, image-guided procedures - no open surgery." },
  { img: "/images/trust-3-card.webp", title: "Faster Recovery", desc: "Same-day procedures with long-term relief." },
  { img: "/images/clinic/consultation.webp", title: "Personalized Plans", desc: "Root-cause diagnosis for treatment made for you." },
];

// --- About checkmark bullets ---
export const aboutBullets = [
  "Evidence-based, minimally invasive care",
  "Personalised treatment plans for every patient",
  "A multidisciplinary team of specialists",
];

// Home video-testimonial carousel: 6 portrait thumbnails (placeholders).
export const homeVideoCount = 6;
