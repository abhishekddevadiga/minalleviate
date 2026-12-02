import { treatmentSteps, consultOffer, type TreatmentStep, type ConsultOffer } from "@/restructure-lp/data/conversionContent";

// Content for the condition landing pages. Knee/Shoulder/Back copy is verbatim
// from the design handoff; the rest is authored in the same voice from the
// clinic's existing site content. Icons are raw inner-SVG strings.

export type ConditionItem = { name: string; desc: string; img?: string };
export type Warning = {
  text: string;
  icon: string;
  /** Emergency red flag — rendered in the alert colour, not the usual lime. */
  urgent?: boolean;
};
export type DiagnosisStep = {
  num: string;
  title: string;
  text: string;
  /** A page's own photo for the step. The default is STEP_ART in components/sections/DiagnosisSteps.tsx. */
  photo?: {
    img: string;
    alt: string;
    /**
     * Two photos shown stacked in the photo's place, for a page whose step
     * needs a pair (the back page's SI joint ultrasound). `img` is then only
     * the first of them, for the AI-mark check.
     */
    imgs?: { img: string; alt: string }[];
  };
};
export type Treatment = { label: string; title: string; text: string; img?: string };
export type Diff = { title: string; text: string; icon: string };
export type Faq = { q: string; a: string };

/**
 * A video clip. Defaults to YouTube (`id` = video id). For Instagram set
 * `platform:"instagram"`, `id` = post shortcode, and `ig` = the URL type.
 */
export type VideoTestimonial = {
  id: string;
  title: string;
  platform?: "youtube" | "instagram";
  /** Instagram only — the path segment in the post URL. Defaults to "reel". */
  ig?: "reel" | "tv" | "p";
};

export type ConditionPage = {
  slug: string;
  /**
   * The hub page's title and meta description. 60 and 160 characters at
   * most, so search results show them whole. The hero heading and subhead
   * are longer and stay on the page.
   */
  metaTitle: string;
  metaDesc: string;
  breadcrumb: string;
  /** Short label used in the booking flow + section copy, e.g. "Knee". */
  shortLabel: string;
  hero: {
    eyebrow: string;
    h1: string;
    /** The paragraph under the heading. The meta description is `metaDesc`. */
    subhead: string;
    /** Benefit bullets shown in the hero. Falls back to `subhead` if absent. */
    points?: string[];
    /** Hero photo. Falls back to the shared banner if absent. */
    img?: string;
    /**
     * Portrait crop for phones. The clinic's own per-condition mobile banners —
     * a landscape 2.4:1 hero cropped into a portrait box leaves an
     * unrecognisable close-up with the highlighted joint outside the frame.
     */
    imgMobile?: string;
  };
  concernDefault: string;
  /** Self-qualification checklist ("Do you have…") — Playbook §2.2 #2. */
  symptoms: string[];
  /** `bullets` (3–5 short points) render instead of `paragraphs` when present — patients skim, they don't read walls of text. */
  anatomy: { eyebrow: string; h2: string; paragraphs: string[]; bullets?: string[]; img?: string };
  conditions: { limeLead: string; restHeading: string; intro: string; items: ConditionItem[] };
  warnings: { h2: string; items: Warning[] };
  diagnosis: { h2: string; steps: DiagnosisStep[] };
  approach: { h2: string; treatments: Treatment[] };
  diffs: { intro: string; items: Diff[] };
  cta: { h2: string; subhead: string };
  faqs: Faq[];
  /** Educational clips from our doctors for this condition. Section hidden when empty. */
  doctorVideos?: VideoTestimonial[];
  /** Override the shared 3-step explainer where a condition needs different
   *  wording — e.g. spine pages, which are not diagnosed on ultrasound. */
  treatmentSteps?: TreatmentStep[];
  /** Override the shared first-consultation offer, e.g. to drop the
   *  ultrasound scan on pages where it isn't part of the pathway. */
  consultOffer?: ConsultOffer;
};

const check = '<path d="M20 6 9 17l-5-5"/>';

// Shared treatment tabs — identical copy across all three condition pages.
const sharedTreatments: Treatment[] = [
  { label: "Nerve Blocks", title: "Nerve Blocks", text: "Nerve blocks involve precisely injecting an anaesthetic near specific nerves to interrupt pain signals. It eases the pain and helps us find the source of your discomfort.", img: "/images/clinic/ultrasound-guided-procedure.webp" },
  { label: "Targeted / Image Guided Orthobiologics", title: "Targeted / Image Guided Orthobiologics", text: "PRP therapy uses a concentration of your own blood platelets to accelerate healing of injured tendons, ligaments, muscles, and joints - promoting natural tissue repair and reducing inflammation.", img: "/images/clinic/prp-centrifuge.webp" },
  { label: "Prolotherapy", title: "Prolotherapy", text: "Prolotherapy is a regenerative injection therapy that stimulates the body's natural healing process to strengthen and repair weak or injured ligaments and tendons.", img: "/images/treatments/prolotherapy.webp" },
  { label: "Viscosupplementation", title: "Viscosupplementation", text: "Viscosupplementation restores cushioning in the joint with hyaluronic acid - improving lubrication, easing stiffness, and reducing pain, particularly in knee osteoarthritis. A quick, image-guided procedure with minimal downtime.", img: "/images/clinic/knee-injection.webp" },
  { label: "Non-Surgical Image Guided Orthopaedics", title: "Adipose-Derived Cell Therapy", text: "Adipose-derived cell therapy uses regenerative cells from your own fat tissue to support the natural repair of damaged cartilage, joints, and soft tissue - a minimally invasive option for stubborn, degenerative joint pain.", img: "/images/treatments/adipose.png" },
  { label: "Radiofrequency", title: "Radiofrequency Ablation", text: "This minimally invasive procedure uses heat from radio waves to target specific nerves, blocking pain signals from reaching the brain.", img: "/images/clinic/c-arm-guided-procedure.webp" },
  { label: "Physiotherapy", title: "Physiotherapy", text: "Our customized physiotherapy programs use targeted exercises and manual therapy to restore movement, improve strength, and reduce pain - empowering you to regain function and prevent future injuries.", img: "/images/treatments/physiotherapy.png" },
  { label: "Lifestyle Changes", title: "Lifestyle Changes", text: "We guide you in making sustainable lifestyle adjustments - nutrition, exercise, and stress management - to support your treatment, enhance recovery, and improve your overall quality of life.", img: "/images/treatments/lifestyle.png" },
];

// Viscosupplementation is an intra-articular (joint-space) procedure, so it is
// not offered for spine or elbow pain — drop that tab on those pages.
const treatmentsNoVisco: Treatment[] = sharedTreatments.filter(
  (t) => t.label !== "Viscosupplementation",
);

/**
 * Spine pages get their own imagery: the shared photos show knee procedures,
 * which is misleading on a back or neck page.
 *
 * Nerve blocks and radiofrequency show the clinic's own photograph of a
 * spinal injection under the C-arm. The client's purpose-shot set of 13 Aug
 * 2026 had a lumbar and a cervical version of each, but those are AI-made,
 * and the NMC guidelines of 6 Oct 2026 bar AI images in promotion (clause
 * 7.2). Prolotherapy has no real spine photograph yet, so it keeps the AI
 * one until the client sends one (NMC audit N39).
 */
const SPINE_INJECTION_PHOTO = "/images/clinic/c-arm-guided-procedure.webp";
const spineTreatments = (region: "back" | "neck"): Treatment[] =>
  treatmentsNoVisco.map((t) => {
    if (t.label === "Nerve Blocks" || t.label === "Radiofrequency") return { ...t, img: SPINE_INJECTION_PHOTO };
    if (t.label === "Prolotherapy") return { ...t, img: `/images/treatments/prolotherapy-${region}.webp` };
    return t;
  });

const backTreatments: Treatment[] = spineTreatments("back");

/**
 * Adipose-derived cell therapy - relabelled "Non-Surgical Image Guided
 * Orthopaedics" - is a joint/cartilage regeneration option and is not part of
 * the cervical pathway, so the neck page drops that tab as well as
 * viscosupplementation. Client instruction, 12 Aug 2026.
 */
const neckTreatments: Treatment[] = spineTreatments("neck").filter(
  (t) => t.label !== "Non-Surgical Image Guided Orthopaedics",
);

/**
 * Same problem as the spine pages, same remedy: the shared nerve-block,
 * prolotherapy and radiofrequency photographs are all knee procedures, which
 * the client flagged as misleading on a shoulder page. No shoulder equivalent
 * exists yet, so all three drop to the neutral placeholder rather than showing
 * the wrong joint — the lumbar-agnostic RFA shot used on the spine pages is a
 * spinal procedure and would be just as wrong here.
 *
 * Viscosupplementation stays: the shoulder is a true joint space, so unlike the
 * spine pages the procedure genuinely applies.
 */
const shoulderTreatments: Treatment[] = sharedTreatments.map((t) => {
  if (t.label === "Nerve Blocks" || t.label === "Prolotherapy" || t.label === "Radiofrequency") {
    const { img: _drop, ...rest } = t;
    return rest;
  }
  return t;
});

/**
 * Spine diagnosis is driven by clinical and neurological examination with MRI or
 * X-ray where needed — not ultrasound, which is a soft-tissue/peripheral-joint
 * tool. The shared step 1 names ultrasound, so spine pages override it.
 */
const spineTreatmentSteps: TreatmentStep[] = treatmentSteps.map((step) =>
  step.n === "1"
    ? {
        ...step,
        body: "A detailed clinical and neurological examination to find the source of your pain.",
      }
    : step,
);

/**
 * The ultrasound scan is not part of the spine pathway, so back and neck
 * pages replace that line rather than promising a scan they won't perform.
 */
const spineConsultOffer: ConsultOffer = {
  ...consultOffer,
  body:
    "A detailed first consultation with a pain specialist - including a physical and neurological examination, a review of any scans you already have, and a personalised non-surgical treatment plan you can start right away.",
  points: [
    "A full spine and neurological assessment",
    "Review of your existing MRI or X-ray reports",
    "30-45 minutes with a pain specialist",
    "A clear, non-surgical treatment plan",
    "Transparent pricing discussed upfront - no surprises",
  ],
};

// Shared 5-step diagnosis (identical copy across condition pages).
const sharedDiagnosis: DiagnosisStep[] = [
  { num: "01", title: "Clinical History", text: "We start with a detailed discussion about your pain's location and intensity, and what makes it better or worse - building a complete picture of your health." },
  { num: "02", title: "Physical Examination", text: "We test joint mobility, perform neurologic tests, analyse posture, and identify trigger points to localise the source of pain." },
  { num: "03", title: "Neurological Assessment", text: "We evaluate your nervous system by testing reflexes and muscle strength, helping pinpoint the source of your pain." },
  { num: "04", title: "Special Tests", text: "We may use advanced diagnostic tools to confirm the cause, ensuring an accurate, targeted treatment approach." },
  { num: "05", title: "Imaging Studies", text: "Advanced imaging helps exclude complex causes. Combined with physical findings, it guides specific, efficient treatment." },
];

// Standard differentiator cards, parameterised on the pain area (e.g. "knee pain").
const standardDiffs = (area: string): Diff[] => [
  { title: "Non-Surgical Treatment", text: "Evidence-based regenerative medicine, physical therapy, and guided injections - no surgery.", icon: check },
  { title: "Comprehensive Evaluation", text: `Thorough assessments to find the source of your ${area}.`, icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>' },
  { title: "Personalised Plans", text: "Combining physical therapy, medication, and advanced injection therapies for you.", icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>' },
  { title: "Multidisciplinary Team", text: "Pain doctors, physiotherapists and other specialists who work together on your care.", icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M4 20c0-3 2.5-5 5-5s5 2 5 5M15 20c0-2 1-3.5 3-3.5s3 1.5 3 3.5"/>' },
];

export const knee: ConditionPage = {
  slug: "knee-pain",
  metaTitle: "Knee Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Non-surgical knee pain treatment in Bangalore at Alleviate Pain Clinic, for arthritis, meniscus and ligament injuries and other knee conditions.",
  breadcrumb: "Knee Pain",
  shortLabel: "Knee",
  hero: {
    eyebrow: "NON-SURGICAL KNEE CARE",
    h1: "Non-Surgical Knee Pain Treatment in Bangalore",
    subhead:
      "Knee pain doesn't have to mean surgery. At Alleviate Pain Clinic, we treat knee pain with evidence-based, minimally invasive care, without an operation.",
    points: [
      "Finds **the source of the pain** before treatment",
      "Same-day procedures, **little to no downtime**",
      "Care from a **team of specialists**",
      "**Image-guided** injections",
      "Care for **arthritis, meniscus & ligament injuries**",
    ],
    img: "/wp-content/uploads/2025/09/knee-pain-mobile-banner-1.webp",
    imgMobile: "/wp-content/uploads/2025/09/knee-pain-desktop-banner.webp",
  },
  concernDefault: "Knee Pain",
  symptoms: [
    "Pain while climbing stairs, standing up, or walking",
    "Pain on the inside of the knee",
    "Pain on squatting",
    "Swelling, stiffness, or warmth in the knee",
    "A grinding, clicking, or locking sensation",
    "The knee gives way or feels unstable",
    "Pain that worsens after activity or at night",
    "Difficulty fully bending or straightening the knee",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Knee Anatomy",
    paragraphs: [
      "The structure of the knee is key to understanding the causes of pain. The knee has bones (tibia, femur, patella), shock-absorbing cartilage, the menisci, ligaments (ACL, PCL, MCL, LCL), tendons, and supportive muscles. These structures align to allow steady flexion, walking, and standing.",
      "Any of them can be damaged or inflamed - causing pain, mechanical symptoms, or instability. Our team of knee pain experts uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The knee joins three bones - the tibia, femur and patella (kneecap).",
      "Cartilage and the menisci cushion the joint and absorb shock with every step.",
      "Four ligaments (ACL, PCL, MCL, LCL) keep the knee stable; tendons and muscles power movement.",
      "When any of these is worn, torn or inflamed, you feel pain, stiffness or instability.",
      "We find which structure is involved, then plan treatment for that structure.",
    ],
    img: "/images/conditions/knee-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Knee Pain Conditions",
    intro:
      "Alleviate Pain Clinic provides non-surgical treatment of knee pain in Bangalore. We specialise in a wide range of knee disorders - including:",
    items: [
      { name: "Knee Osteoarthritis", desc: "The most common knee condition. We use regenerative therapies and physiotherapy to treat it without surgery.", img: "/images/conditions/knee-pain/knee-osteoarthritis.webp" },
      { name: "Quadriceps Tendonitis", desc: "Anterior knee pain from overuse. We build an individualised plan of physical therapy, PRP, and stretching.", img: "/images/conditions/knee-pain/quadriceps-tendonitis.webp" },
      { name: "Chondromalacia Patella", desc: "Softening of the cartilage under the kneecap, treated with guided exercises, taping, and regenerative injections.", img: "/images/conditions/knee-pain/chondromalacia-patella.webp" },
      { name: "Iliotibial Band Syndrome", desc: "An overuse injury affecting runners and cyclists. We use structural therapy, foam rolling, and strengthening.", img: "/images/conditions/knee-pain/iliotibial-band-syndrome.webp" },
      { name: "Knee Bursitis", desc: "Bursa inflammation causing sharp pain. We use ultrasound-guided aspiration and anti-inflammatory therapy.", img: "/images/conditions/knee-pain/knee-bursitis.webp" },
      { name: "Knee Tendonitis", desc: "A common overuse injury causing inflammation. We create a personalised recovery plan.", img: "/images/conditions/knee-pain/knee-tendonitis.webp" },
      { name: "MCL & LCL Tear", desc: "Ligament injuries managed conservatively with braces, physical therapy, and PRP injections.", img: "/images/conditions/knee-pain/mcl-and-lcl-tear.webp" },
      { name: "ACL & PCL Tear", desc: "Partial tears often need no surgery. We combine regenerative injections and neuromuscular re-education.", img: "/images/conditions/knee-pain/acl-and-pcl-tear.webp" },
      { name: "Meniscal Tears", desc: "Meniscus injuries causing locking and instability, treated with physical therapy and regenerative medicine.", img: "/images/conditions/knee-pain/meniscal-tears.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Knee Pain",
    items: [
      { text: "Inability to bear weight or a feeling of instability.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Significant swelling or visible deformity.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
      { text: "Fever with redness and warmth, suggesting infection.", icon: '<path d="M12 2v10M9 5l3-3 3 3"/><circle cx="12" cy="17" r="4"/>' },
      { text: "Persistent pain that does not respond to self-care.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
    ],
  },
  diagnosis: {
    h2: "How We Diagnose Knee Pain",
    steps: [
      { num: "01", title: "Clinical History", text: "We start with a detailed discussion about your pain's location and intensity, and what makes it better or worse - building a complete picture of your health." },
      { num: "02", title: "Physical Examination", text: "We test joint mobility, perform neurologic tests, analyse posture, and identify trigger points to localise the source of pain." },
      { num: "03", title: "Neurological Assessment", text: "We evaluate your nervous system by testing reflexes and muscle strength, helping pinpoint the source of your pain." },
      { num: "04", title: "Special Tests", text: "We may use advanced diagnostic tools to confirm the cause, ensuring an accurate, targeted treatment approach." },
      { num: "05", title: "Imaging Studies", text: "Advanced imaging helps exclude complex causes. Combined with physical findings, it guides specific, efficient treatment." },
    ],
  },
  approach: { h2: "Our Approach to Non-Surgical Knee Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "Alleviate specialises in knee pain treatment without surgery, tailored to your individual needs.",
    items: [
      { title: "Non-Surgical Treatment", text: "Evidence-based regenerative medicine, physical therapy, and guided injections - no surgery.", icon: check },
      { title: "Comprehensive Evaluation", text: "Thorough assessments to find the source of your knee pain.", icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>' },
      { title: "Personalised Plans", text: "Combining physical therapy, medication, and advanced injection therapies for you.", icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>' },
      { title: "Multidisciplinary Team", text: "Pain doctors, physiotherapists and other specialists who work together on your care.", icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M4 20c0-3 2.5-5 5-5s5 2 5 5M15 20c0-2 1-3.5 3-3.5s3 1.5 3 3.5"/>' },
    ],
  },
  cta: { h2: "Take the First Step Toward Pain-Free Knees", subhead: "Book a consultation with our knee pain specialists today." },
  // Educational clips from our doctors (YouTube). Titles lightly copy-edited.
  doctorVideos: [
    { id: "Ku_YaLOPzF8", title: "Early Knee Arthritis? PRP & Prolotherapy Explained (Hindi)" },
    { id: "vP0fVY9Idj8", title: "Knee Pain at a Young Age? It's Not Normal" },
    { id: "Qev-84QkLLE", title: "Understanding Knee Osteoarthritis - Symptoms & Treatments" },
    { id: "d3eM733-Too", title: "PRP & Prolotherapy as First-Line Treatment for Meniscal Injuries" },
    { id: "Gd4q4R4wGME", title: "What Is a Meniscus Injury? Dr. Roshan Explains" },
    { id: "-6-fX35z8Yg", title: "PRP Injections for Knee Recovery - How Many Do You Need?" },
    { id: "fq_VB8pMQLk", title: "Knee Osteoarthritis: PRP Dosage & Sessions That Work" },
    { id: "ElBHKVYqGvE", title: "Struggling With Knee Pain or Arthritis?" },
    { id: "8Xj7SDfId6s", title: "Effective Treatments for Knee Osteoarthritis" },
    { id: "nk6KBvrpi1s", title: "Why Does Knee Arthritis Happen?" },
    { id: "08CMSlymAgo", title: "Knee Pain Is Common - But It Shouldn't Be Ignored" },
  ],
  faqs: [
    { q: "Can knee pain really be treated without surgery?", a: "Often, yes. Many knee conditions - including osteoarthritis, tendonitis, and partial ligament tears - are often treated with non-surgical care such as regenerative injections, physiotherapy, and image-guided procedures." },
    { q: "What non-surgical treatments do you offer for the knee?", a: "We offer nerve blocks, PRP therapy, prolotherapy, radiofrequency ablation, ultrasound-guided injections, physiotherapy, and lifestyle guidance - tailored to your specific diagnosis." },
    { q: "How long is the recovery?", a: "Most of our procedures are outpatient with minimal downtime. Your doctor will tell you what to expect after your procedure." },
    { q: "How do I know if my knee pain is serious?", a: "Seek care if you cannot bear weight, notice significant swelling or deformity, have fever with redness and warmth, or if pain persists despite self-care." },
  ],
};

export const shoulder: ConditionPage = {
  slug: "shoulder-pain",
  metaTitle: "Shoulder Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Shoulder pain treatment in Bangalore at Alleviate Pain Clinic: the shoulder, its common disorders, how they are diagnosed, and non-surgical options.",
  breadcrumb: "Shoulder Pain",
  shortLabel: "Shoulder",
  hero: {
    eyebrow: "NON-SURGICAL SHOULDER CARE",
    h1: "Shoulder Pain Treatment & Doctors in Bangalore",
    subhead:
      "Shoulder pain can restrict daily activities and reduce your quality of life. Consulting the right specialist makes all the difference. Here you'll find an overview of the shoulder, common disorders, how they're diagnosed, and the non-surgical shoulder pain treatment options offered at Alleviate Pain Clinic.",
    img: "/wp-content/uploads/2025/09/Shoulder-Pain-Treatment-Desktop.webp",
    imgMobile: "/wp-content/uploads/2025/09/Shoulder-Pain-Treatment-Mobile.webp",
  },
  concernDefault: "Shoulder Pain",
  symptoms: [
    "Pain lifting your arm or reaching overhead",
    "Difficulty sleeping on the affected side",
    "Weakness when lifting or carrying objects",
    "Stiffness or reduced range of motion",
    "Clicking, catching, or a locking feeling",
    "Pain reaching behind your back",
    "A constant deep ache in the shoulder or upper arm",
    "Shoulder pain that flares after overhead work or sport",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Shoulder Anatomy",
    paragraphs: [
      "The shoulder is a highly mobile, complex joint capable of a great array of movements. It comprises the glenohumeral joint (between the humerus head and the glenoid cavity), the acromioclavicular (AC) joint, and the scapulothoracic joint.",
      "Supporting muscles include the rotator cuff (supraspinatus, infraspinatus, teres minor, subscapularis) plus the deltoid, biceps, and triceps. Tendons and ligaments add strength and enable movement. Understanding this anatomy helps us diagnose and treat shoulder pain accurately.",
    ],
    bullets: [
      "The shoulder is the body's most mobile joint - three joints working as one.",
      "The rotator cuff (four muscles) holds the ball centred and stable through its huge range of motion.",
      "Tendons, ligaments and the labrum add strength and grip.",
      "Injury or wear to any of these brings pain, weakness or a stiff, restricted shoulder.",
      "We identify the structure involved, then plan non-surgical treatment for it.",
    ],
    img: "/images/conditions/shoulder-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Shoulder Pain Conditions",
    intro:
      "A multidisciplinary, non-surgical approach - orthopaedic consultants and pain specialists, advanced imaging and ultrasound guidance, and modern regenerative treatments focused on your recovery.",
    items: [
      { name: "Frozen Shoulder", desc: "Also known as adhesive capsulitis, it causes progressive loss of mobility and pain. Early diagnosis is key to treating it effectively without surgery.", img: "/images/conditions/shoulder-pain/frozen-shoulder.webp" },
      { name: "Rotator Cuff Injuries", desc: "Tears or tendinitis from repetitive overhead activity, trauma, or degeneration. Symptoms include pain when lifting, weakness, and difficulty reaching behind the back.", img: "/images/conditions/shoulder-pain/rotator-cuff-injuries.webp" },
      { name: "Glenoid Labral Tears", desc: "The labrum stabilises the shoulder socket. Tears cause instability, pain, clicking, and restricted motion - common in athletes or after dislocations.", img: "/images/conditions/shoulder-pain/glenoid-labral-tears.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Shoulder Pain",
    items: [
      { text: "Constant pain that does not improve within 2-3 weeks.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Severe pain at night, disturbing sleep.", icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' },
      { text: "Redness, warmth, and swelling suggesting infection.", icon: '<path d="M12 2v10M9 5l3-3 3 3"/><circle cx="12" cy="17" r="4"/>' },
      { text: "Restricted motion or impaired function.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Nerve damage, such as weakness or numbness.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
    ],
  },
  diagnosis: {
    h2: "How We Diagnose Shoulder Pain",
    steps: [
      { num: "01", title: "Clinical History", text: "We start with a detailed discussion about your pain's location and intensity, and what makes it better or worse - building a complete picture of your health." },
      { num: "02", title: "Physical Examination", text: "We test joint mobility, perform neurologic tests, analyse posture, and identify trigger points to localise the source of pain." },
      { num: "03", title: "Neurological Assessment", text: "We evaluate your nervous system by testing reflexes and muscle strength, helping pinpoint the source of your pain." },
      { num: "04", title: "Special Tests", text: "We may use advanced diagnostic tools to confirm the cause, ensuring an accurate, targeted treatment approach." },
      { num: "05", title: "Imaging Studies", text: "Advanced imaging helps exclude complex causes. Combined with physical findings, it guides specific, efficient treatment." },
    ],
  },
  approach: { h2: "Our Approach to Non-Surgical Shoulder Treatment", treatments: shoulderTreatments },
  diffs: {
    intro: "Patient-centred shoulder care built around avoiding unnecessary surgery.",
    items: [
      { title: "Non-Surgical Treatments", text: "Advanced, evidence-based regenerative medicine, physical therapy, and guided injections with specialists in musculoskeletal care.", icon: check },
      { title: "Quick Procedures", text: "Most procedures are outpatient with low downtime, so patients can return to work and daily life quickly.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { title: "Customized & Advanced", text: "Each patient gets a custom plan using ultrasound and MRI guidance, regenerative injection therapies, and progressive recovery strategies.", icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>' },
    ],
  },
  cta: { h2: "Get Back to Doing What You Love", subhead: "Book a consultation with our shoulder pain specialists today." },
  // Client-supplied 2026-08-12. Titles are the real YouTube titles (fetched via
  // oEmbed), lightly trimmed — not invented. Instagram's oEmbed needs an app
  // token, so that one carries a descriptive title like the back-page reels.
  doctorVideos: [
    { id: "i8uKu1AIvB0", title: "Frozen Shoulder Explained - Symptoms, Causes & Treatment" },
    { id: "8Jb5-oGM38o", title: "Frozen Shoulder: The Triple Procedure, Without Surgery" },
    { id: "Uf-v9ZNRp2Y", title: "Why Diabetic Patients Get Severe Shoulder Stiffness" },
    { id: "d-rUhtCTDsE", title: "PRP & Prolotherapy for Rotator Cuff Tendinopathy" },
    { id: "qxtKCFcJya4", title: "Clicking or Cracking in the Shoulder: What Crepitus Means" },
    { id: "QxeTxfaJO6o", title: "Rotator Cuff Injury: Symptoms, Causes & Treatment (Kannada)" },
    { id: "DM7HTnxyj41", title: "Shoulder Care - From Our Specialists", platform: "instagram", ig: "reel" },
  ],
  faqs: [
    { q: "What are the common causes of shoulder pain?", a: "Common causes include rotator cuff injury, frozen shoulder, bursitis, tendinitis, labral tears, and arthritis. Overuse, trauma, poor posture, and repetitive motion also contribute. Accurate diagnosis is essential to the correct non-surgical treatment plan." },
    { q: "How do I know if my shoulder pain is serious?", a: "Shoulder pain that lasts longer than two weeks, limits motion, causes weakness or numbness, or comes with swelling, redness, or fever can be serious. An acute injury, an audible pop, or inability to lift the arm warrants prompt medical examination." },
    { q: "What non-surgical treatments do you offer for the shoulder?", a: "We offer physiotherapy, ultrasound-guided injections, PRP therapy, adipose-derived cell therapy, and prolotherapy. These localised therapies aim to reduce inflammation and restore movement." },
    { q: "How long does recovery take without surgery?", a: "Recovery varies with the condition and its severity. Your specialist will explain what to expect for your diagnosis." },
  ],
};

export const back: ConditionPage = {
  slug: "back-and-spine-pain",
  metaTitle: "Back Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Non-surgical back and spine pain treatment in Bangalore at Alleviate Pain Clinic, with diagnosis, image-guided injections and physiotherapy.",
  breadcrumb: "Back & Spine Pain",
  shortLabel: "Back",
  hero: {
    eyebrow: "NON-SURGICAL SPINE CARE",
    h1: "Non-Surgical Back Pain Treatment & Doctors in Bangalore",
    subhead:
      "Millions are affected by back pain - caused by lifestyle, ageing, injuries, and degenerative changes. At Alleviate Pain Clinic, our specialists deliver the latest non-surgical treatment and care, aimed at relieving pain and restoring mobility without surgery.",
    img: "/wp-content/uploads/2025/09/male-doctor-explaining-spine-patient-1.webp",
    imgMobile: "/wp-content/uploads/2025/09/back-pain-mobile-banner.webp",
  },
  concernDefault: "Back Pain",
  symptoms: [
    "Pain that radiates into the hip, leg, or foot",
    "Stiffness after sitting or first thing in the morning",
    "Numbness, tingling, or weakness in the legs",
    "Pain that worsens when bending or lifting",
    "Difficulty standing or walking for long periods",
    "A dull ache or sharp, shooting back pain",
    "Muscle spasms or tightness across the lower back",
    "Pain that eases lying down but worsens on sitting",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Back & Spine Anatomy",
    paragraphs: [
      "The spine is a complex of vertebrae, discs, joints, and ligaments connected with numerous nerves and muscle tendons. It gives stability, mobility, and safety to the spinal cord.",
      "Injury, degeneration, stress, or misalignment of any of these parts can result in constant pain and limited movement. Our team of back pain experts uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The spine stacks vertebrae, cushioned by discs and linked by small facet joints.",
      "Ligaments and muscles hold it stable; the spinal cord and nerve roots run through and between the bones.",
      "A worn disc, irritated joint or pinched nerve can each trigger back pain or sciatica.",
      "Poor posture, ageing and heavy lifting speed up this wear and tear.",
      "We pinpoint the exact source - muscle, joint, disc or nerve - and treat it without surgery.",
    ],
    img: "/images/conditions/back-and-spine-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Back Pain Conditions",
    intro:
      "Our experts at Alleviate Pain Clinic provide accurate diagnosis and proper therapy for a broad range of back pain problems - concentrating on non-surgical and minimally invasive interventions:",
    items: [
      { name: "Low Back Pain", desc: "One of the most common musculoskeletal complaints - from muscle or disc strain or poor posture. Our back pain specialists diagnose accurately and use non-surgical treatment to restore spinal function and ease.", img: "/images/conditions/back-and-spine-pain/low-back-pain.webp" },
      { name: "Tail Bone Pain", desc: "Coccydynia is often caused by trauma, prolonged sitting, or childbirth. We offer image-guided injections, manual therapy, and postural correction to reduce pain.", img: "/images/conditions/back-and-spine-pain/tail-bone-pain.webp" },
      { name: "Sacroiliac Joint Dysfunction", desc: "When the SI joint becomes unstable or inflamed, causing lower back, hip, or leg pain. We use enhanced diagnostics, SI joint injections, and focused physical therapy.", img: "/images/conditions/back-and-spine-pain/sacroiliac-joint-dysfunction.webp" },
      { name: "Piriformis Syndrome", desc: "The sciatic nerve is compressed by the piriformis muscle, causing buttock and leg pain. We use trigger point therapy, stretching programs, and guided injections.", img: "/images/conditions/back-and-spine-pain/piriformis-syndrome.webp" },
      { name: "Spondylolisthesis", desc: "When one vertebra slips over another, pressing on nerves. We focus on conservative care - core stabilization, bracing, and minimally invasive treatments.", img: "/images/conditions/back-and-spine-pain/spondylolisthesis.webp" },
      { name: "Spinal Stenosis", desc: "Narrowing of the spinal canal squeezes the spinal cord, causing numbness, weakness, and difficulty walking. We use physical therapy, anti-inflammatory injections, and radiofrequency.", img: "/images/conditions/back-and-spine-pain/spinal-stenosis.webp" },
      { name: "Scoliosis", desc: "A lateral deviation of the spine that can cause pain and muscle fatigue. We use posture correction, image-guided pain interventions, and physical therapy.", img: "/images/conditions/back-and-spine-pain/scoliosis.webp" },
      { name: "Herniated Discs", desc: "A slipped disc irritates surrounding nerves, causing pain, numbness, or weakness - often causing sciatica. We use epidural injections, nerve blocks, and rehabilitation.", img: "/images/conditions/back-and-spine-pain/herniated-discs.webp" },
      { name: "Degenerative Disc Disease", desc: "Age-related breakdown of spinal discs, causing pain, instability, and reduced flexibility. We use regenerative treatments, strengthening exercise, and non-intensive care.", img: "/images/conditions/back-and-spine-pain/degenerative-disc-disease.webp" },
      { name: "Myofascial Pain Syndrome", desc: "Trigger points within muscles cause referred pain, mostly in the lower back. We combine dry needling, ultrasound treatment, and myofascial release.", img: "/images/conditions/back-and-spine-pain/myofascial-pain-syndrome.webp" },
      { name: "Facet Joint Syndrome", desc: "Localized back pain from facet joint arthritis or irritation. We offer medial branch block, radiofrequency ablation, and posture correction.", img: "/images/conditions/back-and-spine-pain/facet-joint-syndrome.webp" },
      { name: "Post Laminectomy Syndrome", desc: "Also called failed back surgery syndrome - persistent or recurrent pain after spinal surgery. We use nerve blocks, radiofrequency, and regenerative therapies.", img: "/images/conditions/back-and-spine-pain/post-laminectomy-syndrome.webp" },
      { name: "Lumbar Radiculopathy", desc: "Commonly known as sciatica - nerve irritation at the base of the spine causing pain radiating down the leg. We use image-guided epidural injections, nerve root blocks, and rehab.", img: "/images/conditions/back-and-spine-pain/lumbar-radiculopathy.webp" },
      { name: "Kyphosis", desc: "An extreme forward curve of the thoracic spine, most common in the elderly. We improve posture with spinal braces and physiotherapy - a non-surgical approach.", img: "/images/conditions/back-and-spine-pain/kyphosis.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Back Pain",
    // The first three are cauda equina red flags — a surgical emergency, not a
    // "book an appointment" prompt. They lead the list and say so explicitly.
    items: [
      { text: "Loss of bladder or bowel control, or difficulty passing urine.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' , urgent: true },
      { text: "Numbness around the groin, buttocks or inner thighs - known as saddle numbness.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' , urgent: true },
      { text: "Leg weakness that is getting worse, or new difficulty walking.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' , urgent: true },
      { text: "Persistent pain: discomfort lasting more than a few weeks.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Severe pain that doesn't improve with rest.", icon: '<path d="M10 3v8c0 5 3 6 3 10"/><circle cx="10" cy="4" r="1.6"/>' },
      { text: "Radiating pain spreading down the legs, especially below the knee.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
      { text: "Numbness or tingling in the legs or feet.", icon: '<path d="M4 12h6l2-5 3 10 2-5h3"/>' },
      { text: "Unintended weight loss, fever, or night pain alongside back pain.", icon: '<path d="M12 3a4 4 0 0 0 0 8 4 4 0 0 0 0-8z"/><path d="M6 21c0-4 3-6 6-6s6 2 6 6"/>' },
    ],
  },
  diagnosis: {
    h2: "How We Diagnose Back Pain",
    steps: [
      { num: "01", title: "Clinical History", text: "We start with a detailed discussion about your pain's location and intensity, and what makes it better or worse - building a complete picture of your health." },
      { num: "02", title: "Physical Examination", text: "We test spinal mobility, perform neurologic tests, analyse posture, and identify trigger points - localising whether the source is muscular, structural, or nerve-related." },
      { num: "03", title: "Neurological Assessment", text: "We evaluate your nervous system by testing reflexes and muscle strength, helping pinpoint the source of your pain." },
      { num: "04", title: "Special Tests", text: "We may use advanced diagnostic tools to confirm the cause, ensuring an accurate, targeted treatment approach." },
      { num: "05", title: "Imaging Studies", text: "Advanced imaging helps exclude complex causes. Combined with physical findings, it guides specific, efficient treatment." },
    ],
  },
  approach: { h2: "Our Approach to Non-Surgical Back Pain Treatment", treatments: backTreatments },
  treatmentSteps: spineTreatmentSteps,
  consultOffer: spineConsultOffer,
  diffs: {
    intro: "Alleviate specialises in back pain treatment without surgery, tailored to your individual needs.",
    items: [
      { title: "Non-Surgical Treatment", text: "Evidence-based regenerative medicine, physical therapy, and guided injections - no surgery.", icon: check },
      { title: "Comprehensive Evaluation", text: "Thorough assessments to find the source of your back pain.", icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>' },
      { title: "Personalised Plans", text: "Combining physical therapy, medication, and advanced injection therapies for you.", icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>' },
      { title: "Multidisciplinary Team", text: "Pain doctors, physiotherapists and other specialists who work together on your care.", icon: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.4"/><path d="M4 20c0-3 2.5-5 5-5s5 2 5 5M15 20c0-2 1-3.5 3-3.5s3 1.5 3 3.5"/>' },
    ],
  },
  cta: { h2: "Take the First Step Toward a Pain-Free Back", subhead: "Book a consultation with our back pain specialists today." },
  // Client-supplied 2026-08-11. Titles are the real YouTube titles (fetched via
  // oEmbed), lightly trimmed — not invented.
  doctorVideos: [
    { id: "SuhswuvD1YY", title: "Not All Back Pain Is the Same" },
    { id: "pRR9I45CxsE", title: "Herniated Disc Explained in 30 Seconds" },
    { id: "9nqz_lWeGyY", title: "How to Relieve Sciatic Pain Without Surgery" },
    { id: "dc4MWmq9_Zc", title: "Sciatica Relief & Back Pain Treatment" },
    { id: "8bQ68HzOL5s", title: "Understanding Sciatica: Causes and Treatment" },
    { id: "cpKO9n7KCio", title: "L4-L5 Disc Bulge: Causes, Risk Factors & Non-Surgical Approaches" },
    { id: "uAHalDaayjw", title: "Sacroiliac (SI) Joint Pain: Causes, Symptoms & Treatment" },
    { id: "oW6saN2NmuI", title: "Sacroiliac Joint Dysfunction: Prolotherapy for Chronic Low Back Pain" },
    { id: "LE2owLeI3uw", title: "Chronic Pain Generators in the Lower Back, Explained" },
    { id: "ZWJ21NPy8EE", title: "5 Red Flags You Shouldn't Ignore About Chronic Back Pain" },
    { id: "CyH1giPZyxQ", title: "Lower Back Pain: How PRP and Prolotherapy Can Help" },
    { id: "V8HqwCPlAPo", title: "Failed Back Surgery Syndrome: Prolotherapy Treatment" },
    { id: "xQFvEBNSGUs", title: "S1 Nerve Root Injection for L5-S1 Disc Prolapse Under Fluoroscopy" },
    { id: "OkclTxyRt40", title: "Coccydynia (Tailbone Pain): Treatment Without Surgery" },
    { id: "Addd7k3tEqo", title: "Tail Bone Pain Treatment" },
    { id: "EqQyiyMrDBM", title: "Vitamin D Deficiency & Back Pain" },
    { id: "Y2tEd-dHrvQ", title: "What Is a Herniated Disc? (Kannada)" },
    { id: "KrNqAhl9UmA", title: "What Is Endoscopic Spine Surgery?" },
    { id: "DOn3n-Xkjvg", title: "Back & Spine Care - From Our Specialists", platform: "instagram", ig: "reel" },
    { id: "CrBLAsws3sQ", title: "Back & Spine Care - From Our Specialists", platform: "instagram", ig: "tv" },
    { id: "CfBHb7gjTmw", title: "Back & Spine Care - From Our Specialists", platform: "instagram", ig: "tv" },
  ],
  faqs: [
    { q: "Can back pain really be treated without surgery?", a: "Often, yes. Many back and spine conditions - including herniated discs, sciatica, facet joint syndrome, and degenerative disc disease - are often treated with non-surgical care such as regenerative injections, physiotherapy, and image-guided procedures." },
    // "ultrasound-guided" was wrong here and contradicted the spine pathway set
    // out above: the spine is injected under fluoroscopy/X-ray, not ultrasound.
    { q: "What non-surgical treatments do you offer for back pain?", a: "We offer nerve blocks, PRP therapy, prolotherapy, radiofrequency ablation, ozone therapy, image-guided injections, physiotherapy, and lifestyle guidance - tailored to your specific diagnosis." },
    { q: "How long is the recovery?", a: "Most of our procedures are outpatient with minimal downtime. Your doctor will tell you what to expect after your procedure." },
    { q: "How do I know if my back pain is serious?", a: "Seek care if pain persists more than a few weeks, is severe and unrelieved by rest, radiates down the legs below the knee, or comes with weakness, numbness, or unintended weight loss." },
  ],
};

export const neck: ConditionPage = {
  slug: "neck-pain",
  metaTitle: "Neck Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Non-surgical neck pain treatment in Bangalore at Alleviate Pain Clinic, with precise diagnosis and minimally invasive, image-guided interventions.",
  breadcrumb: "Neck Pain",
  shortLabel: "Neck",
  hero: {
    eyebrow: "NON-SURGICAL NECK CARE",
    h1: "Non-Surgical Neck Pain Treatment & Doctors in Bangalore",
    subhead:
      "Long hours at screens, poor posture, and modern lifestyles have made neck pain one of the most common complaints we see. At Alleviate Pain Clinic, we treat neck pain without surgery, through precise diagnosis and minimally invasive, image-guided interventions.",
    img: "/wp-content/uploads/2025/09/neck-pain-banner_resized.webp",
    imgMobile: "/wp-content/uploads/2025/09/freepik__retouch__79068-1.webp",
  },
  concernDefault: "Neck Pain",
  symptoms: [
    "Sharp or electric pain radiating into the shoulder or arm",
    "Pins and needles, tingling, or numbness in the arm or hand",
    "Stiffness or a dull ache that worsens through the day",
    "Difficulty turning the head fully",
    "Headaches starting at the back of the head",
    "Pain between the shoulder blades or disturbed sleep",
    "Grinding or clicking when you move your neck",
    "Pain that flares after long hours at a screen",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Neck Anatomy",
    paragraphs: [
      "The neck - the cervical spine - is built from seven vertebrae (C1-C7) separated by shock-absorbing discs and linked by facet joints that allow smooth movement. Nerve roots exit between the vertebrae and travel to the shoulder, arm, and hand.",
      "Age-related disc wear, bone spurs, or a bulging disc can narrow these nerve passages and irritate the joints and nerves - causing pain, stiffness, or symptoms that radiate down the arm. Our team of neck pain experts uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The neck (cervical spine) is seven vertebrae separated by shock-absorbing discs.",
      "Facet joints allow smooth turning and nodding; nerve roots exit to the shoulder, arm and hand.",
      "Disc wear, bone spurs or a bulging disc can narrow these nerve passages.",
      "That irritation causes pain, stiffness, or symptoms that radiate down the arm.",
      "We locate the exact level involved and treat it with precise, image-guided care.",
    ],
    img: "/images/conditions/neck-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Neck Pain Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for the full range of neck problems - including:",
    items: [
      { name: "Cervical Radiculopathy", desc: "A pinched nerve root in the neck causing pain, tingling, or weakness radiating into the arm. We use image-guided cervical epidural injections, PRP, prolotherapy, and structured physiotherapy.", img: "/images/conditions/neck-pain/cervical-radiculopathy.webp" },
      { name: "Cervical Facet Joint Syndrome", desc: "Inflamed or degenerated facet joints causing stiffness, a dull ache, and limited motion. We offer fluoroscopy-guided facet injections, medial branch blocks, and radiofrequency ablation.", img: "/images/conditions/neck-pain/cervical-facet-joint-syndrome.webp" },
      { name: "Neck Pain / Injury", desc: "Strains, ligament sprains, whiplash, and disc problems - common in desk workers. Treated with physiotherapy, trigger point injections, facet injections, and prolotherapy.", img: "/images/conditions/neck-pain/neck-pain-injury.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Neck Pain",
    // The first four are cervical myelopathy red flags — cord compression, which
    // is a surgical emergency rather than a "book an appointment" prompt, so
    // they lead the list and render in the alert colour. Client instruction,
    // 12 Aug 2026; same treatment the back page gives cauda equina.
    items: [
      { text: "Arm or hand weakness that is getting worse.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>', urgent: true },
      { text: "Clumsy hands - dropping things, or trouble with buttons, keys or handwriting.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>', urgent: true },
      { text: "Unsteadiness on your feet, or a change in the way you walk.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>', urgent: true },
      { text: "Loss of bladder or bowel control, or difficulty passing urine.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>', urgent: true },
      { text: "Pain lasting more than a week or spreading to the arms.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Numbness, tingling, or weakness in the arms or hands.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
      { text: "Difficulty turning the head, or a stiff neck with headache.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Neck pain after a fall or accident.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
      // Balance used to be paired with fever here; it has moved up to the urgent
      // group, where it belongs, so this line is now fever alone.
      { text: "Fever alongside neck pain or a stiff neck.", icon: '<path d="M12 2v10M9 5l3-3 3 3"/><circle cx="12" cy="17" r="4"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Neck Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Neck Treatment", treatments: neckTreatments },
  treatmentSteps: spineTreatmentSteps,
  consultOffer: spineConsultOffer,
  diffs: {
    intro: "Alleviate specialises in neck pain treatment without surgery, tailored to your individual needs.",
    items: standardDiffs("neck pain"),
  },
  cta: { h2: "Take the First Step Toward a Pain-Free Neck", subhead: "Book a consultation with our neck pain specialists today." },
  // Client-supplied 2026-08-12. Real YouTube titles via oEmbed, lightly trimmed.
  doctorVideos: [
    { id: "TTAwXIcUXv0", title: "Stop Looking Down: Protect Your Neck from Text Neck" },
    { id: "6Dj9rzhL4FM", title: "Cervical Radiculopathy, Explained by Dr Roshan" },
    { id: "TN_W0Sx_E_4", title: "Reasons Behind Neck Pain & Chronic Neck Pain Treatment (Hindi)" },
  ],
  faqs: [
    { q: "What are the common causes of neck pain?", a: "Muscle strain, poor posture, cervical spondylosis, disc bulges, whiplash injuries, and pinched nerves are the most common causes - often linked to long screen hours and forward-head posture." },
    { q: "Can neck pain be treated without surgery?", a: "Often, yes. Many neck conditions are treated with non-surgical care such as physiotherapy, image-guided injections, and radiofrequency ablation. Surgery is reserved for severe or progressive neurological cases." },
    { q: "How do I know if my neck pain is serious?", a: "Seek care if pain radiates into the arms, comes with numbness or weakness, follows an accident, or is accompanied by fever or balance problems." },
    { q: "What happens if neck pain is left untreated?", a: "Persistent neck problems can lead to chronic pain, reduced mobility, postural changes, and in some cases progressive nerve irritation - early diagnosis keeps treatment simple." },
  ],
};

export const elbow: ConditionPage = {
  slug: "elbow-pain",
  metaTitle: "Elbow Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Elbow pain treatment in Bangalore at Alleviate Pain Clinic for tennis elbow, golfer's elbow and other conditions, without surgery.",
  breadcrumb: "Elbow Pain",
  shortLabel: "Elbow",
  hero: {
    eyebrow: "NON-SURGICAL ELBOW CARE",
    h1: "Elbow Pain Treatment & Doctors in Bangalore",
    subhead:
      "Elbow pain can turn everyday tasks - lifting, gripping, even typing - into a struggle. Whether it comes from overuse, trauma, or underlying disease, early diagnosis matters. We treat elbow pain without surgery, using regenerative therapies, image-guided injections, and physiotherapy.",
    img: "/wp-content/uploads/2025/09/Elbow-Pain-Treatment-Desktop.webp",
    imgMobile: "/wp-content/uploads/2025/09/Elbow-Pain-Treatment-Mobile.webp",
  },
  concernDefault: "Elbow Pain",
  symptoms: [
    "Pain on the outer or inner side of the elbow",
    "Pain that worsens when gripping, lifting, or twisting",
    "Weak grip or difficulty holding objects",
    "Stiffness or inability to fully straighten the arm",
    "Numbness or tingling in the forearm or fingers",
    "A snapping or locking sensation in the joint",
    "Tenderness to touch over the bony point of the elbow",
    "Pain that flares with repetitive gripping or racquet sports",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Elbow Anatomy",
    paragraphs: [
      "The elbow is a joint formed by three bones - the humerus, radius, and ulna - that work together to bend, straighten, and rotate the forearm. Muscles, tendons, ligaments, and fluid-filled bursae surround the joint, giving it strength and smooth movement.",
      "Inflammation, degeneration, or trauma to any of these structures can cause pain and restricted movement. Our team of elbow pain experts uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The elbow joins three bones - the humerus, radius and ulna - to bend, straighten and rotate the forearm.",
      "Muscles and tendons anchor here, powering grip and wrist movement.",
      "Ligaments stabilise the joint; small bursae let the surfaces glide smoothly.",
      "Overuse, inflammation or trauma to any of these causes elbow pain and stiffness.",
      "We find the exact structure at fault and heal it with regenerative, non-surgical care.",
    ],
    img: "/images/conditions/elbow-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Elbow Pain Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for the full range of elbow problems - including:",
    items: [
      { name: "Tennis Elbow", desc: "Lateral epicondylitis - overuse of the forearm extensor tendons causing outer-elbow pain when gripping or lifting. We treat it with ultrasound-guided PRP and prolotherapy, bracing, and shockwave therapy.", img: "/images/conditions/elbow-pain/tennis-elbow.webp" },
      { name: "Golfer's Elbow", desc: "Medial epicondylitis - inflamed tendons on the inner elbow, painful with gripping and wrist movement. Treated with regenerative therapies, activity modification, and physiotherapy.", img: "/images/conditions/elbow-pain/golfers-elbow.webp" },
      { name: "Ulnar Nerve Entrapment", desc: "A compressed nerve at the elbow causing pain with tingling, numbness, or weakness in the forearm and fingers. Diagnosed with nerve conduction studies and treated without surgery.", img: "/images/conditions/elbow-pain/ulnar-nerve-entrapment.webp" },
      { name: "Elbow Bursitis", desc: "Inflammation of the bursa causing swelling and tenderness at the tip of the elbow. We use ultrasound-guided aspiration and anti-inflammatory therapy.", img: "/images/conditions/elbow-pain/elbow-bursitis.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Elbow Pain",
    items: [
      { text: "Pain that persists for more than a few days.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Inability to bend or straighten the arm.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Sharp pain with numbness or weakness in the hand or wrist.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
      { text: "Bruising, swelling, or snapping and locking of the joint.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Elbow Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Elbow Treatment", treatments: treatmentsNoVisco },
  diffs: {
    intro: "Alleviate specialises in elbow pain treatment without surgery, tailored to your individual needs.",
    items: standardDiffs("elbow pain"),
  },
  cta: { h2: "Take the First Step Toward a Pain-Free Elbow", subhead: "Book a consultation with our elbow pain specialists today." },
  faqs: [
    { q: "What are the common causes of elbow pain?", a: "Overuse injuries such as tennis elbow and golfer's elbow are the most common, alongside arthritis, bursitis, nerve compression, and ligament strain - usually from repetitive motion, poor ergonomics, or trauma." },
    { q: "What is the difference between tennis elbow and golfer's elbow?", a: "Location. Tennis elbow causes pain on the outer (lateral) side of the elbow; golfer's elbow on the inner (medial) side. Both come from repetitive strain, and a physical examination tells them apart." },
    { q: "Is PRP effective for elbow pain?", a: "PRP is one option for chronic tennis or golfer's elbow that hasn't improved with physiotherapy and medication. Ultrasound-guided PRP with prolotherapy is typically given over 2-3 sittings, combined with exercise. Your doctor will advise whether it suits your case." },
    { q: "Can elbow pain come from a nerve?", a: "It can. Ulnar nerve entrapment at the elbow causes pain along with tingling, numbness, or weakness in the forearm and fingers. Nerve conduction studies confirm the diagnosis." },
  ],
};

export const handWrist: ConditionPage = {
  slug: "hand-and-wrist-pain",
  metaTitle: "Hand & Wrist Pain Treatment in Bangalore | Alleviate",
  metaDesc: "Hand and wrist pain treatment in Bangalore at Alleviate Pain Clinic, with ultrasound and EMG diagnosis, guided injections and physiotherapy.",
  breadcrumb: "Hand & Wrist Pain",
  shortLabel: "Hand & Wrist",
  hero: {
    eyebrow: "NON-SURGICAL HAND & WRIST CARE",
    h1: "Hand & Wrist Pain Treatment & Doctors in Bangalore",
    subhead:
      "Your hands are part of nearly everything you do - typing, cooking, driving, gripping. We combine advanced diagnostics like ultrasound and EMG with non-surgical treatment - PRP, prolotherapy, guided injections, physiotherapy, and ergonomic retraining.",
    img: "/wp-content/uploads/2025/09/Hand-Wrist-Pain-Treatment-Desktop.webp",
    imgMobile: "/wp-content/uploads/2025/09/Hand-Wrist-Pain-Treatment-Mobile.webp",
  },
  concernDefault: "Hand & Wrist Pain",
  symptoms: [
    "Numbness or tingling in the thumb and fingers",
    "Pain along the thumb side of the wrist",
    "Weak grip or dropping objects",
    "Swelling, redness, or warmth in the joint",
    "Clicking or catching when moving the wrist or fingers",
    "Night-time pins and needles that disturb sleep",
    "A tender lump or thickening in the palm or wrist",
    "Stiff finger joints, especially in the morning",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Hand & Wrist Anatomy",
    paragraphs: [
      "The hand and wrist are among the most complex structures in the body: eight small carpal bones arranged in two rows, the metacarpals and phalanges that move the fingers, and an intricate network of tendons and ligaments providing support and movement.",
      "Three major nerves - the median, ulnar, and radial - power movement and sensation, while the intrinsic hand muscles and forearm flexors and extensors drive grip and fine motion. Damage to any of these structures can cause pain, weakness, or numbness.",
    ],
    bullets: [
      "The wrist has eight small carpal bones; the hand adds the long metacarpals and finger bones.",
      "An intricate web of tendons and ligaments moves the fingers and supports the joints.",
      "Three nerves - median, ulnar and radial - drive movement and sensation.",
      "Compression, inflammation or wear of any of these causes pain, weakness or numbness.",
      "We diagnose the precise structure involved and restore function without surgery.",
    ],
    img: "/images/conditions/hand-and-wrist-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Hand & Wrist Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for the full range of hand and wrist problems - including:",
    items: [
      { name: "Carpal Tunnel Syndrome", desc: "Compression of the median nerve at the wrist causing numbness, tingling, and weakness in the thumb and first three fingers. We use nerve studies, ergonomic assessment, and targeted therapies to avoid surgery.", img: "/images/conditions/hand-and-wrist-pain/carpal-tunnel-syndrome.webp" },
      { name: "De Quervain's Tenosynovitis", desc: "Swollen tendons on the thumb side of the wrist making thumb and wrist movement painful. Treated with physiotherapy, thumb bracing, ultrasound-guided injections, PRP, and prolotherapy.", img: "/images/conditions/hand-and-wrist-pain/de-quervains-tenosynovitis.webp" },
      { name: "Wrist Tendinitis", desc: "Inflamed wrist tendons from repetitive strain, causing pain and swelling with movement. We build a personalised recovery plan.", img: "/images/conditions/hand-and-wrist-pain/wrist-tendinitis.webp" },
      { name: "Hand & Wrist Arthritis", desc: "Joint degeneration causing pain, stiffness, and reduced grip strength. We offer regenerative injections, splinting, and rehabilitation - without surgery.", img: "/images/conditions/hand-and-wrist-pain/hand-and-wrist-arthritis.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Hand & Wrist Pain",
    items: [
      { text: "Pain, numbness, or tingling that persists despite rest.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Weak grip or clumsiness with everyday tasks.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Swelling, redness, or warmth around the joint.", icon: '<path d="M12 2v10M9 5l3-3 3 3"/><circle cx="12" cy="17" r="4"/>' },
      { text: "Clicking or catching, or symptoms that disturb sleep.", icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Hand & Wrist Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Hand & Wrist Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "Alleviate specialises in hand and wrist pain treatment without surgery, tailored to your individual needs.",
    items: standardDiffs("hand & wrist pain"),
  },
  cta: { h2: "Get Your Grip Back - Without Surgery", subhead: "Book a consultation with our hand & wrist specialists today." },
  faqs: [
    { q: "Why is my hand or wrist aching?", a: "Common causes include overuse, repetitive stress, injury, arthritis, tendinitis, and nerve compression such as carpal tunnel syndrome. Identifying the exact cause early prevents long-term damage." },
    { q: "When is hand or wrist pain serious?", a: "See a doctor if pain lasts more than a week, or comes with swelling, numbness, reduced grip strength, visible deformity, or symptoms that limit daily function." },
    { q: "What happens if it's left untreated?", a: "Conditions like tendonitis and carpal tunnel syndrome are progressive - untreated, they can lead to chronic pain, joint stiffness, weakness, and in some cases permanent nerve damage." },
    { q: "What non-surgical treatments do you offer for the hand and wrist?", a: "PRP therapy, prolotherapy, nerve blocks, ultrasound-guided injections, physiotherapy, ergonomic retraining, and lifestyle modification - tailored to your diagnosis." },
  ],
};

export const hip: ConditionPage = {
  slug: "hip-pain",
  metaTitle: "Hip Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Hip pain treatment in Bangalore at Alleviate Pain Clinic: a customised, non-surgical plan for arthritis, bursitis and other causes of hip pain.",
  breadcrumb: "Hip Pain",
  shortLabel: "Hip",
  hero: {
    eyebrow: "NON-SURGICAL HIP CARE",
    h1: "Hip Pain Treatment & Doctors in Bangalore",
    subhead:
      "Hip pain limits everything from walking to sleeping. Whether the cause is arthritis, overuse, or age-related degeneration, our hip specialists build a customised, non-surgical treatment plan, which can include regenerative medicine.",
    img: "/wp-content/uploads/2025/09/Best-Hip-Treatment-Desktop.webp",
    imgMobile: "/wp-content/uploads/2025/09/Best-Hip-Treatment-Mobile.webp",
  },
  concernDefault: "Hip Pain",
  symptoms: [
    "Pain in the hip, groin, thigh, or buttocks",
    "Stiffness that makes bending or walking difficult",
    "Pain that worsens at night or after sitting",
    "A limp, or reduced range of motion",
    "Clicking or catching in the joint",
    "Pain radiating down the thigh",
    "Difficulty putting on shoes or socks",
    "Aching after walking or climbing stairs",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Hip Anatomy",
    paragraphs: [
      "The hip is a ball-and-socket joint - the head of the femur sitting in the acetabulum of the pelvis - cushioned by cartilage and lubricated by the synovial membrane. The gluteal muscles, hip flexors, strong ligaments, tendons, and bursae stabilise the joint, with sensation carried by the sciatic and femoral nerves.",
      "Wear of the cartilage, inflammation of the bursae or tendons, or muscle overuse can each cause pain and stiffness. Our team of hip pain experts uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The hip is a ball-and-socket joint - the femur head sitting in the pelvis, cushioned by cartilage.",
      "Strong muscles, ligaments, tendons and bursae stabilise it for walking and standing.",
      "The sciatic and femoral nerves carry sensation around the joint.",
      "Cartilage wear, or inflamed bursae and tendons, brings pain and stiffness.",
      "We target the exact cause - often postponing or avoiding hip replacement.",
    ],
    img: "/images/conditions/hip-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Hip Pain Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for the full range of hip problems - including:",
    items: [
      { name: "Hip Osteoarthritis", desc: "Wear-and-tear loss of cartilage in the ball-and-socket joint, most common after 50. We use PRP, prolotherapy, adipose-derived cell therapy, and viscosupplementation to restore comfort without replacement surgery.", img: "/images/conditions/hip-pain/hip-osteoarthritis.webp" },
      { name: "Hip Bursitis", desc: "Inflamed bursae causing sharp pain on the outside of the hip. Treated with physical therapy, anti-inflammatories, PRP, and ultrasound-guided injections.", img: "/images/conditions/hip-pain/hip-bursitis.webp" },
      { name: "Hip Tendinitis", desc: "Overuse inflammation of the hip tendons causing gradual, activity-related pain. We combine targeted physiotherapy with regenerative injections.", img: "/images/conditions/hip-pain/hip-tendinitis.webp" },
      { name: "Hip Impingement", desc: "Abnormal contact between ball and socket that pinches soft tissue, causing groin pain. Managed with activity modification, guided injections, and rehabilitation.", img: "/images/conditions/hip-pain/hip-impingement.webp" },
      { name: "Avascular Necrosis (AVN)", desc: "Reduced blood supply to the hip bone causes bone tissue to die, leading to pain and stiffness. Treatment may include medications, physiotherapy, and joint-preserving procedures or hip replacement in advanced cases.", img: "/images/conditions/hip-pain/avascular-necrosis.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Hip Pain",
    items: [
      { text: "Pain lasting more than two weeks.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Pain that worsens at night or limits walking.", icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' },
      { text: "Increasing stiffness, swelling, or tenderness.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Pain radiating to the groin or thigh.", icon: '<path d="M10 3v8c0 5 3 6 3 10"/><circle cx="10" cy="4" r="1.6"/>' },
      { text: "Hip pain with fever or weight loss.", icon: '<path d="M12 3a4 4 0 0 0 0 8 4 4 0 0 0 0-8z"/><path d="M6 21c0-4 3-6 6-6s6 2 6 6"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Hip Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Hip Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "Alleviate specialises in hip pain treatment without surgery, tailored to your individual needs.",
    items: standardDiffs("hip pain"),
  },
  cta: { h2: "Move Freely Again - Without Hip Surgery", subhead: "Book a consultation with our hip pain specialists today." },
  faqs: [
    { q: "What causes hip pain without an injury?", a: "Arthritis, bursitis, tendinitis, hip impingement, and posture-related muscle overuse are the usual culprits - they develop gradually and, left alone, settle into chronic pain." },
    { q: "Can hip pain be treated without surgery?", a: "Often, yes. Options include physiotherapy, prolotherapy, PRP, and adipose-derived cell therapy. Your specialist will advise which suits your case." },
    { q: "How long does recovery take?", a: "Recovery time varies with the condition and the treatment. Your specialist will explain what to expect for your diagnosis." },
    { q: "When should I see a doctor for hip pain?", a: "If pain lasts beyond a few days, interferes with daily life, worsens at night, or comes with swelling, stiffness, or trouble walking - early diagnosis prevents complications." },
  ],
};

export const footAnkle: ConditionPage = {
  slug: "foot-and-ankle-pain",
  metaTitle: "Foot & Ankle Pain Treatment in Bangalore | Alleviate",
  metaDesc: "Foot and ankle pain treatment in Bangalore at Alleviate Pain Clinic for heel pain, tendon problems and joint pain, without surgery.",
  breadcrumb: "Foot & Ankle Pain",
  shortLabel: "Foot & Ankle",
  hero: {
    eyebrow: "NON-SURGICAL FOOT & ANKLE CARE",
    h1: "Foot & Ankle Pain Treatment & Doctors in Bangalore",
    subhead:
      "Every step counts. Our foot and ankle specialists treat heel pain, tendon problems, and joint pain with advanced non-surgical care - shockwave therapy, image-guided PRP and prolotherapy, orthotics, and rehabilitation.",
    img: "/wp-content/uploads/2025/09/649d2744-0be3-4833-ac2f-551ac4b22268.jpg",
    imgMobile: "/wp-content/uploads/2025/09/freepik__retouch__79068-1.webp",
  },
  concernDefault: "Foot & Ankle Pain",
  symptoms: [
    "Heel pain that's worst on the first steps of the morning",
    "Pain along the Achilles tendon during or after activity",
    "Swelling, redness, or warmth around the heel or ankle",
    "Pain standing on tiptoes or walking uphill",
    "Instability or difficulty walking",
    "Numbness or tingling in the toes",
    "A visible bump or thickening at the back of the heel",
    "Pain that eases with rest but returns with activity",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Foot & Ankle Anatomy",
    paragraphs: [
      "The foot and ankle contain 26 bones and 33 joints, held together by an intricate network of ligaments and tendons. The plantar fascia supports the arch, the Achilles tendon - the largest tendon in the body - connects the calf muscles to the heel, and fluid-filled bursae cushion the moving parts.",
      "Together these structures carry your entire body weight through every step, so overuse, degeneration, or injury to any of them causes pain that is hard to ignore. Our team uses accurate anatomical knowledge to build an individualised diagnostic and treatment plan.",
    ],
    bullets: [
      "The foot and ankle pack in 26 bones and 33 joints, laced with ligaments and tendons.",
      "The plantar fascia supports the arch; the Achilles - the body's largest tendon - powers each step.",
      "Small bursae cushion the moving parts as they bear your whole body weight.",
      "Overuse, degeneration or injury to any of these causes hard-to-ignore pain.",
      "We identify the exact structure involved and treat it without surgery.",
    ],
    img: "/images/conditions/foot-and-ankle-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Foot & Ankle Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for the full range of foot and ankle problems - including:",
    items: [
      { name: "Plantar Fasciitis", desc: "Degeneration of the plantar fascia causing stabbing heel pain, worst on the first steps of the morning. We treat chronic cases with image-guided PRP and prolotherapy, shockwave therapy, stretching, and orthotics.", img: "/images/conditions/foot-and-ankle-pain/plantar-fasciitis.webp" },
      { name: "Achilles Tendonitis", desc: "Overuse inflammation and degeneration of the Achilles tendon, painful with movement. Treated with shockwave therapy, image-guided regenerative injections, and progressive eccentric strengthening.", img: "/images/conditions/foot-and-ankle-pain/achilles-tendonitis.webp" },
      { name: "Retrocalcaneal Bursitis", desc: "An inflamed bursa between the heel bone and Achilles tendon causing pain at the back of the heel. We use ultrasound-guided injections, PRP with prolotherapy, and footwear correction.", img: "/images/conditions/foot-and-ankle-pain/retrocalcaneal-bursitis.webp" },
      { name: "Ankle Sprains & Instability", desc: "Ligament injuries that leave the ankle weak or unstable. Managed with bracing, prolotherapy to strengthen the ligaments, and balance retraining.", img: "/images/conditions/foot-and-ankle-pain/ankle-sprains-and-instability.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Foot & Ankle Pain",
    items: [
      { text: "Pain lasting more than two weeks despite rest.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Worsening redness, swelling, or warmth.", icon: '<path d="M12 2v10M9 5l3-3 3 3"/><circle cx="12" cy="17" r="4"/>' },
      { text: "Difficulty walking, instability, or numbness in the toes.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
      { text: "Sudden sharp pain, a “pop”, or visible deformity.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Foot & Ankle Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Foot & Ankle Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "Alleviate specialises in foot and ankle pain treatment without surgery, tailored to your individual needs.",
    items: standardDiffs("foot & ankle pain"),
  },
  cta: { h2: "Get Back on Your Feet - Without Surgery", subhead: "Book a consultation with our foot & ankle specialists today." },
  faqs: [
    { q: "What are the common causes of foot and ankle pain?", a: "Plantar fasciitis, Achilles tendonitis, ankle sprains, arthritis, bursitis, flat feet, and nerve compression. Overuse, unsupportive footwear, obesity, and diabetes all raise the risk." },
    { q: "Can foot and ankle pain be treated without surgery?", a: "Often, yes. Options include physiotherapy, PRP, shockwave therapy, orthotics, and guided exercise. Surgery is considered only after a thorough non-surgical course." },
    { q: "How do you treat chronic heel pain?", a: "For stubborn heel pain, one option is image-guided PRP into the plantar fascia combined with prolotherapy of the surrounding ligaments - typically 2-3 sessions - alongside shockwave therapy, stretching, and orthotics." },
    { q: "How can I prevent foot and ankle pain?", a: "Wear supportive shoes, warm up before activity, strengthen the feet and ankles, keep a healthy weight, increase activity gradually, and treat minor pain early - before it becomes chronic." },
  ],
};

export const headache: ConditionPage = {
  slug: "headaches",
  metaTitle: "Headache & Migraine Treatment in Bangalore | Alleviate",
  metaDesc: "Headache and migraine treatment in Bangalore at Alleviate Pain Clinic, with image-guided nerve blocks, trigger point injections and other options.",
  breadcrumb: "Headaches",
  shortLabel: "Headache",
  hero: {
    eyebrow: "BEYOND MEDICATION-ONLY CARE",
    h1: "Headache & Migraine Treatment & Doctors in Bangalore",
    subhead:
      "Headaches and migraines are among the most common - and most under-treated - conditions in the world. Our multidisciplinary team goes beyond medication-only management, using image-guided nerve blocks, trigger point injections, and radiofrequency techniques to treat chronic and complicated headaches at their source.",
    img: "/wp-content/uploads/2025/09/52e656ef-b8b1-494f-9716-c046c9c77bd0.jpg",
    imgMobile: "/wp-content/uploads/2025/09/freepik__retouch__79068-1.webp",
  },
  concernDefault: "Headaches",
  symptoms: [
    "Intense throbbing or pulsing pain, often one-sided",
    "Nausea, or sensitivity to light and sound",
    "Aura - flashes of light or blind spots before the pain",
    "Sharp, electric-shock-like facial pain",
    "Headaches starting at the back of the head or neck",
    "Headaches that keep returning or resist medication",
    "Pain triggered by chewing, talking, or cold wind",
    "A tight band of pressure around the head",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Headache Anatomy",
    paragraphs: [
      "Headache pain arises from the pain-sensitive structures around the brain: the trigeminal nerve that carries facial sensation, the cranial arteries, the meninges that wrap the brain, and the muscles of the jaw, neck, and scalp.",
      "Different headaches involve different structures - migraine involves the blood vessels and trigeminal system, tension headaches the muscles, and cervicogenic headaches the joints and nerves of the upper neck. Finding the true source makes targeted treatment possible.",
    ],
    bullets: [
      "Headache pain comes from the pain-sensitive structures around the brain - not the brain itself.",
      "The trigeminal nerve carries facial sensation; cranial arteries and the meninges are also involved.",
      "Muscles of the jaw, neck and scalp are another common source of pain.",
      "Migraine, tension and cervicogenic headaches each involve different structures.",
      "Finding the true source makes targeted treatment possible.",
    ],
    img: "/images/conditions/headaches/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Headache Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and non-surgical treatment for chronic and complicated headache types - including:",
    items: [
      { name: "Migraine", desc: "Intense one-sided throbbing with nausea and light sensitivity, sometimes preceded by aura. We build personalised plans - preventive medication, occipital nerve blocks, PRP, and neuromodulation.", img: "/images/conditions/headaches/migraine.webp" },
      { name: "Trigeminal Neuralgia", desc: "Sudden electric-shock facial pain triggered by talking, chewing, or cold wind. For medication-resistant cases we offer image-guided radiofrequency treatment of the trigeminal ganglion.", img: "/images/conditions/headaches/trigeminal-neuralgia.webp" },
      { name: "Tension-Type Headache", desc: "The everyday pressure-like headache linked to stress and posture. Treated with trigger point injections, physiotherapy, and lifestyle changes.", img: "/images/conditions/headaches/tension-type-headache.webp" },
      { name: "Cervicogenic Headache", desc: "Headache referred from the joints and nerves of the upper neck. Treating the neck - with nerve blocks and radiofrequency - treats the headache.", img: "/images/conditions/headaches/cervicogenic-headache.webp" },
      { name: "Occipital Neuralgia", desc: "Irritation of the occipital nerves causing pain at the back of the head, relieved with targeted occipital nerve blocks.", img: "/images/conditions/headaches/occipital-neuralgia.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Doctor for Headaches",
    items: [
      { text: "Headaches that persist or keep getting worse.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "A headache after a head injury.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Dizziness, visual flickering, nausea, or fainting.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
      { text: "Morning headaches with vomiting.", icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' },
      { text: "Headache with weakness or numbness.", icon: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Headaches", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Non-Surgical Headache Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "Alleviate specialises in treating chronic headaches at their source - without medication dependence.",
    items: standardDiffs("headaches"),
  },
  cta: { h2: "Don't Let Headaches Rule Your Days", subhead: "Book a consultation with our headache specialists today." },
  faqs: [
    { q: "What types of headaches do you treat?", a: "Migraine, tension-type headache, cervicogenic headache, occipital neuralgia, and trigeminal neuralgia - each treated non-surgically with an individualised plan." },
    { q: "How is a migraine different from other headaches?", a: "Migraine is typically one-sided and throbbing, with nausea and sensitivity to light and sound - sometimes preceded by aura. Tension headaches feel like a band of pressure on both sides and are tied to stress and posture." },
    { q: "Can neck problems cause headaches?", a: "Yes. Cervicogenic headaches arise from discs, arthritis, or muscle strain in the cervical spine. Treating the neck - with physiotherapy, nerve blocks, or radiofrequency - reduces the headaches." },
    { q: "What non-surgical options exist for chronic headaches?", a: "Nerve blocks (including occipital nerve blocks), trigger point injections, PRP, radiofrequency ablation, and lifestyle changes - aimed at reducing dependence on daily medication." },
  ],
};

export const chronic: ConditionPage = {
  slug: "chronic-pain",
  metaTitle: "Chronic Pain Treatment in Bangalore | Alleviate Pain Clinic",
  metaDesc: "Chronic pain treatment in Bangalore at Alleviate Pain Clinic: physiotherapy, nutrition, pain psychology and interventional care in one plan.",
  breadcrumb: "Chronic Pain",
  shortLabel: "Chronic Pain",
  hero: {
    eyebrow: "HOLISTIC, SCIENCE-BASED PAIN CARE",
    h1: "Chronic Pain Treatment & Doctors in Bangalore",
    subhead:
      "Pain that lasts beyond three months needs more than painkillers - it needs a team that understands its complexity. We combine regenerative therapies, physiotherapy, nutrition, and pain psychology into one holistic plan. Most procedures take under an hour, with no hospitalisation.",
    img: "/wp-content/uploads/2025/09/neck-pain-banner_resized-1.webp",
    imgMobile: "/wp-content/uploads/2025/09/mobile_optimized_390x800.jpg",
  },
  concernDefault: "Chronic Pain",
  symptoms: [
    "Pain that has lasted more than three months",
    "Widespread aches with fatigue or poor sleep",
    "Burning, tingling, or stabbing nerve pain",
    "Tender “knots” in the muscles",
    "Pain that interferes with work or daily life",
    "Pain that hasn't responded to standard treatment",
    "Low mood or anxiety linked to constant pain",
    "Reduced movement from long-standing stiffness",
  ],
  anatomy: {
    eyebrow: "The Basics",
    h2: "Understanding Chronic Pain",
    paragraphs: [
      "Chronic pain is pain that persists beyond three months - often long after the original injury has healed. It can arise from muscles and fascia (trigger points), from damaged nerves that keep firing (neuralgia), from weakening bone, or from changes in how the nervous system itself processes pain signals.",
      "Because the causes are so varied, chronic pain rarely responds to a single treatment. That is why our approach is multidisciplinary - pain physicians, physiotherapists, nutritionists, and pain psychologists working together from one accurate diagnosis.",
    ],
    bullets: [
      "Chronic pain persists beyond three months - often after the original injury has healed.",
      "It can come from muscles and fascia (trigger points) or from damaged, over-firing nerves.",
      "Weakening bone or a sensitised nervous system can also keep pain going.",
      "Because the causes vary so widely, one treatment alone rarely works.",
      "Our multidisciplinary team treats it from one accurate diagnosis - physicians, physio, nutrition and pain psychology.",
    ],
    img: "/images/conditions/chronic-pain/anatomy.webp",
  },
  conditions: {
    limeLead: "Treatment in Bangalore",
    restHeading: " for All Chronic Pain Conditions",
    intro:
      "Alleviate Pain Clinic provides accurate diagnosis and holistic, non-surgical treatment for a broad range of chronic pain conditions - including:",
    items: [
      { name: "Fibromyalgia", desc: "A complex disorder of widespread pain, fatigue, and disturbed sleep, far more common in women. We combine exercise therapy, medication, nutrition, and pain psychology.", img: "/images/conditions/chronic-pain/fibromyalgia.webp" },
      { name: "Myofascial Trigger Points", desc: "Painful muscle “knots” that refer pain elsewhere and limit movement. Treated with trigger point injections, dry needling, and physiotherapy.", img: "/images/conditions/chronic-pain/myofascial-trigger-points.webp" },
      { name: "Peripheral Neuralgia", desc: "Burning, tingling, or stabbing pain from damaged nerves. We use nerve blocks, radiofrequency ablation, and targeted medication.", img: "/images/conditions/chronic-pain/peripheral-neuralgia.webp" },
      { name: "Osteoporosis", desc: "Weakening bones that cause back and hip pain, height loss, and easy fractures. Our focus: strengthening bone, reducing pain, and preventing fractures.", img: "/images/conditions/chronic-pain/osteoporosis.webp" },
      { name: "Chronic Chest Pain", desc: "Persistent non-cardiac chest pain from muscles, joints, or intercostal nerves - treated with nerve blocks and regenerative therapy once cardiac causes are ruled out.", img: "/images/conditions/chronic-pain/chronic-chest-pain.webp" },
    ],
  },
  warnings: {
    h2: "When to See a Chronic Pain Specialist",
    items: [
      { text: "Pain that has persisted for more than three months.", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>' },
      { text: "Pain that interferes with work, sleep, or daily life.", icon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>' },
      { text: "Pain that hasn't responded to general treatment.", icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>' },
      { text: "Numbness, weakness, or unexplained weight loss.", icon: '<path d="M12 3a4 4 0 0 0 0 8 4 4 0 0 0 0-8z"/><path d="M6 21c0-4 3-6 6-6s6 2 6 6"/>' },
    ],
  },
  diagnosis: { h2: "How We Diagnose Chronic Pain", steps: sharedDiagnosis },
  approach: { h2: "Our Approach to Chronic Pain Treatment", treatments: sharedTreatments },
  diffs: {
    intro: "A multidisciplinary team treating chronic pain at its source - without surgery or dependence on painkillers.",
    items: standardDiffs("chronic pain"),
  },
  cta: { h2: "You Don't Have to Live With Chronic Pain", subhead: "Book a consultation with our pain specialists today." },
  faqs: [
    { q: "What is the most effective treatment for chronic pain?", a: "There is no single answer - effective care combines interventional treatments, rehabilitation, nutrition, and psychology, tailored to your specific diagnosis. That multidisciplinary combination is exactly what we offer." },
    { q: "Is surgery ever necessary for chronic pain?", a: "Rarely - only for severe structural damage. Most patients are treated with image-guided injections, regenerative therapies, and structured rehabilitation." },
    { q: "When should I see a chronic pain specialist?", a: "If your pain has lasted more than three months, interferes with daily life, or has not responded to general treatment, it is time to see a specialist." },
    { q: "What are the strongest non-surgical options?", a: "When conservative care isn't enough, the options include nerve blocks, image-guided corticosteroid injections, and radiofrequency ablation." },
  ],
};

export const conditionPages: Record<string, ConditionPage> = {
  "back-and-spine-pain": back,
  "neck-pain": neck,
  "shoulder-pain": shoulder,
  "knee-pain": knee,
  "elbow-pain": elbow,
  "hand-and-wrist-pain": handWrist,
  "hip-pain": hip,
  "foot-and-ankle-pain": footAnkle,
  "headaches": headache,
  "chronic-pain": chronic,
};

// The concern dropdown's options are in data/concernOptions.ts: a booking form
// is a client component, and importing them from here shipped this whole file
// (82 KB) to the browser on every route.
