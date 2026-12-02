import type { ArticleFaq } from "@/restructure-lp/components/ui/MigratedArticle";
import type { Location } from "@/restructure-lp/data/locations";
import { DAYS } from "@/restructure-lp/data/locations";

/**
 * The branch-page copy, written once and templated on the branch name — the
 * five location pages differ in their NAP, their four nested clinic pages and
 * their cross-links, not in their prose.
 *
 * Everything here is deliberately non-committal about clinical outcomes ("may",
 * "where clinically appropriate") and never claims a service area we don't have
 * a clinic in: the only places named anywhere on these pages are our own five
 * branches.
 */

/** The treatment approaches a plan may draw on, listed under the intro. */
export const modalities = [
  "Interventional pain management",
  "Image-guided procedures",
  "Regenerative medicine",
  "Physiotherapy",
  "Rehabilitation",
  "Nerve blocks",
  "Joint injections",
  "Spinal pain management",
  "Posture and movement correction",
  "Exercise-based rehabilitation",
];

/**
 * One line per condition for the four dedicated clinic pages under this branch.
 * Keyed by the `condition` field on data/clinics.ts, which uses the live
 * spelling (`back-pain`, not `back-and-spine-pain`).
 *
 * One line, not a sentence: the card leads with its photograph and title, and
 * a twenty-word line under each of four cards was the "too much text" the
 * client named. Each is the old sentence cut down, with nothing added.
 */
const CLINIC_BLURB: Record<string, string> = {
  "knee-pain": "Arthritis, injuries and joint pain",
  "back-pain": "Sciatica, spinal conditions and recurring back pain",
  "neck-pain": "Cervical conditions, stiffness and nerve symptoms",
  "shoulder-pain": "Frozen shoulder, rotator cuff problems and stiffness",
};

export function clinicBlurb(condition: string): string {
  return CLINIC_BLURB[condition] ?? "Specialist assessment and non-surgical treatment";
}

/** Six reasons, the last one specific to this branch's own address. */
export function whyChoose(l: Location): { title: string; text: string; icon: string }[] {
  return [
    {
      title: "Specialist Pain Care",
      text: "Consult pain specialists and clinicians who assess the underlying cause of your symptoms before recommending treatment.",
      icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>',
    },
    {
      title: "Non-Surgical Approach",
      text: "Where clinically appropriate, our treatment plans focus on non-surgical and minimally invasive options.",
      icon: '<path d="M4 12h4l2-5 3 10 2-5h5"/>',
    },
    {
      title: "Personalised Treatment",
      text: "Your plan is built around your symptoms, diagnosis, lifestyle, previous treatment and recovery goals.",
      icon: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
    },
    {
      title: "Multidisciplinary Care",
      text: "Pain management may involve doctors, physiotherapists and rehabilitation professionals working together.",
      icon: '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0M15 20a5 5 0 0 1 6-4.6"/>',
    },
    {
      title: "Treatment Options",
      text: "Interventional pain management, image-guided procedures, regenerative approaches and rehabilitation may be part of your plan.",
      icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 10h18M8 18v3M16 18v3M6 21h12"/>',
    },
    {
      title: `Convenient ${l.name} Location`,
      text: `Our clinic is on ${l.area}, making it convenient for residents and working professionals in and around ${l.name}.`,
      icon: '<path d="M12 2s5 5.5 5 10a5 5 0 0 1-10 0c0-4.5 5-10 5-10z"/>',
    },
  ];
}

/** From diagnosis to recovery — the five steps of a course of treatment. */
export const journeySteps: { num: string; title: string; text: string }[] = [
  {
    num: "01",
    title: "Consultation",
    text: "Discuss your symptoms, medical history and how pain is affecting your daily life.",
  },
  {
    num: "02",
    title: "Assessment",
    text: "Our specialists evaluate the likely source of your pain and recommend further diagnostic evaluation when necessary.",
  },
  {
    num: "03",
    title: "Personalised Treatment Plan",
    text: "Based on your condition, we create a treatment plan suited to your specific needs.",
  },
  {
    num: "04",
    title: "Treatment",
    text: "Receive appropriate non-surgical, interventional or rehabilitation-based treatment.",
  },
  {
    num: "05",
    title: "Recovery & Follow-Up",
    text: "Track your progress and make adjustments to your treatment plan where required.",
  },
];

/** The branch FAQ. Answers stay factual — the address and phone come from data. */
export function locationFaqs(l: Location): ArticleFaq[] {
  return [
    {
      q: `What types of pain are treated at Alleviate Pain Clinic in ${l.name}?`,
      a: "Alleviate provides specialist care for a wide range of pain conditions, including knee, back, neck, shoulder, hip, elbow, hand and wrist, foot and ankle pain, headaches and other musculoskeletal and nerve-related conditions.",
    },
    {
      q: `Is Alleviate Pain Clinic in ${l.name} a non-surgical pain clinic?`,
      a: "Alleviate focuses on non-surgical and minimally invasive pain management. The appropriate treatment depends on the diagnosis and individual clinical assessment.",
    },
    {
      q: `Do you have a knee pain specialist in ${l.name}?`,
      a: `Yes. The ${l.name} clinic provides specialist assessment and treatment for a range of knee pain conditions. You can also visit the dedicated Knee Pain Clinic in ${l.name} page for more information.`,
    },
    {
      q: `Do you treat back pain in ${l.name}?`,
      a: `Yes. The ${l.name} clinic provides specialist assessment and treatment for different causes of back and spine pain.`,
    },
    {
      q: `Can I get treatment for neck pain in ${l.name}?`,
      a: "Yes. Alleviate provides specialist neck pain assessment and non-surgical treatment options based on the underlying cause.",
    },
    {
      q: `Do you treat shoulder pain in ${l.name}?`,
      a: "Yes. The clinic provides specialist care for conditions including shoulder pain, frozen shoulder and other shoulder-related problems.",
    },
    {
      q: `How do I book an appointment at Alleviate ${l.name}?`,
      a: `You can request a consultation through this website or contact the ${l.name} clinic directly on ${l.phone}.`,
    },
    {
      q: `Where is Alleviate Pain Clinic located in ${l.name}?`,
      a: `Alleviate ${l.name} is at ${l.address}.`,
    },
    {
      q: "What are the clinic's opening hours?",
      a: `The ${l.name} clinic is open ${DAYS}, ${l.hours}. Please call ahead to confirm timings before you travel.`,
    },
    {
      q: "What should I bring to my consultation?",
      a: "Bring any relevant previous medical reports, scans, prescriptions and information about previous treatments. Your doctor will advise you if additional investigations are required.",
    },
  ];
}

/* ------------------------------------------------------------------ clinics
 * The condition x branch pages (/jayanagar/knee-pain-clinic). Most of what
 * these pages say about the condition itself already exists in
 * data/conditionPages.ts (symptoms, sub-conditions, treatments, diagnosis
 * steps) — so the copy below is only the part that binds a condition to a
 * branch. Nothing here repeats what the hub already says.
 */

/** Display label per clinic condition — clinics.ts uses the live spelling. */
const CONDITION_LABEL: Record<string, string> = {
  "back-pain": "Back Pain",
  "knee-pain": "Knee Pain",
  "neck-pain": "Neck Pain",
  "shoulder-pain": "Shoulder Pain",
};

export function conditionLabel(condition: string): string {
  return CONDITION_LABEL[condition] ?? "Pain";
}

/** The booking form's Concern option for this condition. */
export function conditionConcern(condition: string): string {
  return conditionLabel(condition);
}

/** Six reasons, bound to both the condition and the branch. */
export function clinicWhyChoose(
  condition: string,
  l: Location,
): { title: string; text: string; icon: string }[] {
  const label = conditionLabel(condition).toLowerCase();
  return [
    {
      title: `${conditionLabel(condition)} Specialists`,
      text: `Our ${l.name} team assesses the cause of your ${label} before recommending any treatment.`,
      icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>',
    },
    {
      title: "Non-Surgical Options",
      text: `Where clinically appropriate, ${label} is managed with non-surgical and minimally invasive options.`,
      icon: '<path d="M4 12h4l2-5 3 10 2-5h5"/>',
    },
    {
      title: "Diagnosis First",
      text: "Clinical examination and, where needed, imaging, to find the likely source of the pain before treatment starts.",
      icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    },
    {
      title: "Multidisciplinary Care",
      text: "Pain physicians, physiotherapists and rehabilitation professionals working to one plan.",
      icon: '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0M15 20a5 5 0 0 1 6-4.6"/>',
    },
    {
      title: "Treatment Options",
      text: "Image-guided procedures, regenerative approaches and structured rehabilitation, where they suit your condition.",
      icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 10h18M8 18v3M16 18v3M6 21h12"/>',
    },
    {
      title: `Close to You in ${l.name}`,
      text: `The clinic is on ${l.area}, open ${DAYS}, ${l.hours} - so follow-up and rehab visits stay easy to keep.`,
      icon: '<path d="M12 2s5 5.5 5 10a5 5 0 0 1-10 0c0-4.5 5-10 5-10z"/>',
    },
  ];
}

/** Condition x branch FAQ. Every one of the 20 pages ships with none today. */
export function clinicFaqs(condition: string, l: Location): ArticleFaq[] {
  const Label = conditionLabel(condition);
  const label = Label.toLowerCase();
  return [
    {
      q: `Do I need surgery for my ${label}?`,
      a: `Not always. Alleviate ${l.name} focuses on non-surgical and minimally invasive management. Whether surgery is appropriate depends on your diagnosis and clinical assessment, and our specialists will tell you if you need to see a surgeon.`,
    },
    {
      q: `What ${label} treatments are available at the ${l.name} clinic?`,
      a: `Depending on the cause, treatment may include interventional pain procedures, image-guided injections, regenerative approaches, physiotherapy and structured rehabilitation. Your plan is built after an assessment rather than chosen from a menu.`,
    },
    {
      q: `How is my ${label} assessed?`,
      a: "Your first visit covers your symptoms, medical history and how the pain affects daily life, followed by a physical examination. Imaging is recommended only where it will change the treatment decision.",
    },
    {
      q: "How many sessions will I need?",
      a: "It depends on the condition and how long you have had it. Your specialist will give you an estimate after the assessment.",
    },
    {
      q: `Is the ${l.name} clinic the right branch for me?`,
      a: `The same team and the same treatments are available across all five Alleviate clinics in Bengaluru, so choose whichever is most convenient. Alleviate ${l.name} is at ${l.address}.`,
    },
    {
      q: `How do I book a ${label} consultation in ${l.name}?`,
      a: `Request a callback through the form on this page, or call the ${l.name} clinic directly on ${l.phone}.`,
    },
    {
      q: `What are the ${l.name} clinic's opening hours?`,
      a: `The clinic is open ${DAYS}, ${l.hours}. Please call ahead to confirm timings before you travel.`,
    },
    {
      q: "What should I bring to my first visit?",
      a: "Bring any previous scans, reports and prescriptions, plus a note of treatments you have already tried. It helps your specialist avoid repeating investigations you have already had.",
    },
  ];
}

/* ------------------------------------------------------------------- heroes
 * Benefit bullets under the hero headline, in the same `**bold**` -> lime
 * notation the condition pages use.
 */

export function locationHeroPoints(l: Location): string[] {
  return [
    "Starts with an **assessment** of the cause of your pain",
    "**Non-surgical** and minimally invasive, where clinically appropriate",
    "Care from a **team of doctors and physiotherapists**",
    "**Image-guided** procedures where the diagnosis calls for them",
  ];
}

/** Per-condition hero banner, reusing the condition pages' own photography. */
const CLINIC_HERO_IMG: Record<string, string> = {
  "back-pain": "/images/conditions/back-and-spine-pain/hero.webp",
  "knee-pain": "/images/conditions/knee-pain/hero.webp",
  "neck-pain": "/images/conditions/neck-pain/hero.webp",
  "shoulder-pain": "/images/conditions/shoulder-pain/hero.webp",
};

export function clinicHeroImg(condition: string): string {
  return CLINIC_HERO_IMG[condition] ?? "/images/stock/patients-hero.webp";
}

/** What each condition's page leads with, bound to the branch. */
const CLINIC_HERO_LEAD: Record<string, string> = {
  "back-pain": "We see **disc, sciatica & facet joint pain**",
  "knee-pain": "We see **arthritis, meniscus & ligament injuries**",
  "neck-pain": "We see **cervical disc & nerve-related pain**",
  "shoulder-pain": "We see **frozen shoulder & rotator cuff injuries**",
};

export function clinicHeroPoints(condition: string, l: Location): string[] {
  return [
    "Starts with an **assessment** of the cause of your pain",
    "**Non-surgical** and minimally invasive, where clinically appropriate",
    "**Image-guided** procedures where the diagnosis calls for them",
    CLINIC_HERO_LEAD[condition] ?? "We see **chronic and acute pain**",
    `Seen at our **${l.name}** clinic, ${DAYS}, ${l.hours}`,
  ];
}

/** Real branch photography, shared with the condition pages' gallery. */
export const clinicGallery = [
  "/images/clinic/gallery-6.webp",
  "/images/clinic/gallery-7.webp",
  "/images/clinic/gallery-8.webp",
  ...[1, 2, 3, 4, 5].map((n) => `/images/clinic/gallery-${n}.png`),
];
