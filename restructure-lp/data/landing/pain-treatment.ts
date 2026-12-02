import { shoulder, knee, back } from "@/restructure-lp/data/conditionPages";
import { comparisonRows, CONSULT_INCLUDES } from "@/restructure-lp/data/conversionContent";
import { adSafe, adSafeVideos } from "./adSafe";
import { heroChips, pageDoctors } from "./shoulder-pain";
import { standardHeroStats, type LandingCondition, type LandingPoint, type LandingRecord, type LandingTreatment } from "./record";

/**
 * The generic ad landing page for Alleviate Pain Clinic.
 * Designed for broad search, PMax, and Meta campaigns covering back, joint, and nerve pain.
 */

const whyUs: LandingPoint[] = [
  {
    title: "Fast relief",
    text: "Same-day procedures, little to no downtime",
    icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>',
  },
  {
    title: "Image-guided precision",
    text: "Ultrasound- and X-ray-targeted, not blind, not guesswork",
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  },
  {
    title: "Stay mobile",
    text: "Get back to walking, sitting, lifting and sleeping comfortably",
    icon: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  },
  {
    title: "No hospital stay",
    text: "Same-day, walk-in walk-out treatment",
    icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-5h4v5"/>',
  },
];

const treatments: LandingTreatment[] = [
  {
    title: "Image-guided injections",
    text: "Ultrasound- and X-ray-guided, so each injection reaches the exact source of pain. No guesswork.",
    img: "/images/clinic/igi-generic-xray-square.webp",
    alt: "Four X-rays taken during image-guided injections: the neck, the lower spine, the hip and the wrist",
    icon: '<path d="m18 2 4 4M17 7l3-3M14 4l6 6M19 9 8.7 19.3a2.4 2.4 0 0 1-3.4 0l-.6-.6a2.4 2.4 0 0 1 0-3.4L15 5"/><path d="m9 11 4 4M5 19l-3 3"/>',
  },
  {
    title: "Physiotherapy",
    text: "Therapist-led rehab that restores strength and movement, so relief lasts beyond the procedure.",
    img: "/images/clinic/physiotherapy-wall-squat-back-square.webp",
    alt: "A physiotherapist guiding a patient performing a wall squat exercise in the clinic rehabilitation gym",
    icon: '<circle cx="13" cy="4" r="2"/><path d="m6 20 3.5-5 1.5-4 4 3 3 1"/><path d="m11 11-4 1-2 3"/>',
  },
  {
    title: "Nutrition",
    text: "Anti-inflammatory nutrition guidance that supports tissue healing and long-term joint health.",
    img: "/images/clinic/nutrition-consultation-square.webp",
    alt: "A doctor in a white coat consulting with a patient across a desk with a laptop",
    icon: '<path d="M12 7c-1.5-1.5-4.5-2-6 0-1.8 2.4-1 7 1.5 10 1 1.2 2 1.6 3 1 .9-.5 2.1-.5 3 0 1 .6 2 .2 3-1 2.5-3 3.3-7.6 1.5-10-1.5-2-4.5-1.5-6 0Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  },
  {
    title: "Clinical psychology",
    text: "Chronic pain is physical and mental. Our psychologists help you break the pain-stress cycle.",
    img: "/images/clinic/consultation-talk-square.webp",
    alt: "A clinician talking with a patient across a desk in a consulting room",
    icon: '<path d="M15 21v-2.5a5.5 5.5 0 0 0 3-4.9V12a6 6 0 1 0-12 0v1.5L4.5 16 6 16.8V19a2 2 0 0 0 2 2Z"/><path d="M12 9.5v3M12 15.5h.01"/>',
  },
  {
    title: "Radiofrequency ablation",
    text: "Heat from radio waves switches off the nerves carrying pain, for relief that lasts months at a time.",
    img: "/images/clinic/c-arm-guided-procedure-square.webp",
    alt: "A doctor in a lead apron working under a C-arm X-ray machine beside a draped patient",
    icon: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 15.5a5 5 0 0 0 0-7"/><path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 18.4a9 9 0 0 0 0-12.8"/>',
  },
];

const conditions: LandingCondition[] = [
  {
    name: "Back & Spine Pain",
    img: "/images/cond-low-back-pain.webp",
    signs: [
      "Pain sitting, standing, or bending forward",
      "Stiffness in the lower back after waking",
      "Difficulty lifting or carrying weight",
    ],
    desc: "Slipped or herniated discs, facet joint arthritis, spinal stenosis and spondylolisthesis treated without open surgery.",
  },
  {
    name: "Sciatica & Nerve Pain",
    img: "/images/cond-lumbar-radiculopathy.webp",
    signs: [
      "Sharp shooting pain travelling down the buttock and leg",
      "Tingling, burning sensation, or numbness in the foot",
      "Pain aggravated by prolonged sitting or walking",
    ],
    desc: "Lumbar radiculopathy and piriformis syndrome relieved with precision image-guided nerve blocks and targeted therapy.",
  },
  {
    name: "Knee Pain & Osteoarthritis",
    img: "/images/landing/knee-pain/cond-knee-osteoarthritis.webp",
    signs: [
      "Pain climbing stairs, squatting, or kneeling",
      "Morning stiffness easing after a few minutes of walking",
      "Swelling, clicking, or grinding sensations in the joint",
    ],
    desc: "Cartilage wear, osteoarthritis, meniscus tears and ligament strains treated to restore mobility without knee replacement.",
  },
  {
    name: "Shoulder Pain & Frozen Shoulder",
    img: "/images/landing/shoulder-pain/cond-frozen-shoulder.webp",
    signs: [
      "Inability to lift your arm or reach behind your back",
      "Aching pain that worsens when lying on that side at night",
      "Progressive shoulder stiffness lasting weeks or months",
    ],
    desc: "Adhesive capsulitis, rotator cuff tears, and subacromial bursitis treated with guided hydrodilatation and rehabilitation.",
  },
  {
    name: "Neck Pain & Cervical Spondylosis",
    img: "/images/cond-cervical-radiculopathy.webp",
    signs: [
      "Stiffness turning the head or looking over the shoulder",
      "Pain radiating down the neck into the shoulder and arm",
      "Headaches originating at the base of the skull",
    ],
    desc: "Cervical disc bulges, facet syndrome, and pinched cervical nerves treated with image-guided procedures and posture correction.",
  },
  {
    name: "Hip Pain, Bursitis & Arthritis",
    img: "/images/cond-hip-osteoarthritis.webp",
    signs: [
      "Deep groin pain or outer-hip tenderness when walking",
      "Difficulty rising from a chair or getting out of a car",
      "Stiffness when putting on socks or tying shoes",
    ],
    desc: "Hip osteoarthritis, trochanteric bursitis, and impingement managed without open surgical hip replacement.",
  },
  {
    name: "Foot, Heel & Ankle Pain",
    img: "/images/cond-plantar-fasciitis.webp",
    signs: [
      "Sharp stabbing heel pain on the very first morning step",
      "Aching arch or heel pain that worsens after sitting",
      "Pain or tightness along the Achilles tendon when walking",
    ],
    desc: "Plantar fasciitis, Achilles tendinitis, and chronic ankle sprains treated with ultrasound-guided therapy and orthotic guidance.",
  },
  {
    name: "Elbow, Hand & Wrist Pain",
    img: "/images/cond-tennis-elbow.webp",
    signs: [
      "Pain on the outer or inner elbow when gripping or lifting",
      "Numbness, tingling, or weakness in the fingers and wrist",
      "Discomfort typing, opening jars, or holding tools",
    ],
    desc: "Tennis elbow, golfer's elbow, carpal tunnel syndrome, and wrist tendinitis treated with targeted precision care.",
  },
  {
    name: "Headaches, Migraine & Chronic Pain",
    img: "/images/cond-cervicogenic-headache.webp",
    signs: [
      "Persistent headaches starting in the neck or back of the head",
      "Facial nerve pain or electric-shock sensations",
      "Widespread body aches accompanied by fatigue or brain fog",
    ],
    desc: "Cervicogenic headaches, occipital and trigeminal neuralgia, and fibromyalgia managed with multi-specialist care.",
  },
];

const diagnosisSteps = [
  {
    num: "01",
    title: "Clinical History",
    text: "We take the time to understand your pain story, medical background, past treatments, and how discomfort affects your daily routine.",
    photo: {
      img: "/images/clinic/diagnosis-spine-model-square.webp",
      alt: "A doctor reviewing medical history with a patient in a consultation room",
    },
  },
  {
    num: "02",
    title: "Physical Examination",
    text: "A hands-on physical assessment testing joint movement, muscle strength, stability, and exact pain points across the affected region.",
    photo: {
      img: "/images/clinic/diagnosis-shoulder-exam-square.webp",
      alt: "A doctor performing a hands-on physical examination of a seated patient",
    },
  },
  {
    num: "03",
    title: "Neurological Assessment",
    text: "Checking reflexes, sensory function, and nerve pathways to see if compressed or irritated nerves contribute to your pain.",
    photo: {
      img: "/images/clinic/physiotherapy-overhead-stretch-square.webp",
      alt: "A physiotherapist evaluating patient movement and nerve function in the clinic",
    },
  },
  {
    num: "04",
    title: "Special Tests",
    text: "Point-of-care high-resolution ultrasound imaging to visualise muscles, tendons, ligaments, and joints dynamically in real time.",
    photo: {
      img: "/images/clinic/diagnosis-neck-scan-square.webp",
      alt: "A clinician performing an ultrasound scan during a diagnostic evaluation",
    },
  },
  {
    num: "05",
    title: "Review of Existing Scans",
    text: "In-depth review of your existing MRI, CT, or X-ray reports, correlating imaging findings with your clinical symptoms.",
    photo: {
      img: "/images/clinic/diagnosis-scan-screen-square.webp",
      alt: "A doctor reviewing an MRI scan on a computer screen in the clinic",
    },
  },
];

const warnings = [
  {
    text: "Pain lasting more than two weeks that does not respond to rest or self-care.",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  },
  {
    text: "Sharp or shooting pain travelling down an arm or leg.",
    icon: '<path d="m13 2-9 12h7l-1 8 9-12h-7l1-8z"/>',
  },
  {
    text: "Numbness, tingling, or weakness in your hands, arms, legs, or feet.",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  },
  {
    text: "Aching or constant night pain that disturbs sleep.",
    icon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  },
  {
    text: "Progressive joint stiffness, grinding, or a catching and locking sensation.",
    icon: '<path d="M12 2 2 22h20L12 2z"/><path d="M12 9v5M12 18h.01"/>',
  },
  {
    text: "Sudden severe pain, loss of bowel or bladder control, or loss of leg motor function.",
    icon: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    urgent: true,
  },
];

const candidateVideos = [
  ...(back.doctorVideos?.filter((v) => v.id === "SuhswuvD1YY") ?? []),
  ...(knee.doctorVideos?.filter((v) => v.id === "Qev-84QkLLE") ?? []),
  ...(shoulder.doctorVideos?.filter((v) => v.id === "i8uKu1AIvB0") ?? []),
  ...(shoulder.doctorVideos ?? []),
  ...(knee.doctorVideos ?? []),
  ...(back.doctorVideos ?? []),
];
const seenVideoIds = new Set<string>();
const uniqueCandidateVideos = candidateVideos.filter((v) => {
  if (seenVideoIds.has(v.id)) return false;
  seenVideoIds.add(v.id);
  return true;
});

const faqs = [
  {
    q: "What conditions do you treat without surgery?",
    a: "We treat chronic and acute pain across major joints, the spine, and nerves. This includes back and neck pain, sciatica, slipped discs, knee and hip osteoarthritis, shoulder pain and frozen shoulder, tendonitis, heel pain, and chronic joint stiffness. Every treatment plan is non-surgical and built around your specific diagnosis.",
  },
  {
    q: "What happens during the ₹800 first consultation?",
    a: "Your 30–45 minute consultation includes a physical examination with a pain specialist, an on-site dynamic ultrasound scan when clinically indicated, a thorough review of your medical history and previous scans, and a clear, personalised non-surgical treatment plan.",
  },
  {
    q: "How do image-guided injections and radiofrequency ablation work?",
    a: "Image guidance using high-resolution ultrasound or C-arm fluoroscopy ensures targeted placement directly at the anatomical source of pain. Injections deliver targeted anti-inflammatory medication or nerve blocks to relieve pain. Radiofrequency ablation uses controlled thermal energy to interrupt pain signals from irritated nerves for lasting relief without surgery.",
  },
  {
    q: "How is Alleviate different from taking painkillers or physiotherapy alone?",
    a: "Painkillers often only mask symptoms temporarily, while standalone physiotherapy cannot always overcome severe acute inflammation. Alleviate combines precision image-guided procedures that calm pain generators with structured physiotherapy, anti-inflammatory nutrition, and pain psychology for complete, durable recovery.",
  },
  {
    q: "Will I need a hospital stay or bed rest?",
    a: "No. All procedures at Alleviate Pain Clinic are outpatient and walk-in, walk-out. Most appointments take under an hour, require only local anaesthesia, and allow you to return home the very same day with minimal to no downtime.",
  },
  {
    q: "Which Bengaluru locations can I visit?",
    a: "Alleviate has 5 clinics across Bengaluru: Whitefield, Indiranagar, Jayanagar, Sadashivanagar, and Dasarahalli. Consultations and diagnostic evaluations are available by prior appointment across all five branches.",
  },
];

export const painRecord: LandingRecord = adSafe("lp-pain-v2", {
  lanes: {
    page: "lp-pain",
    waMessage: "Hi Alleviate Pain Clinic, I'd like to know more about your non-surgical pain treatment.",
    bookHref: "/book/",
  },
  concernDefault: "Back Pain",
  callbackPage: "lp_pain_v2",

  hero: {
    eyebrow: "Non-surgical pain clinics in Bengaluru",
    h1Lead: "Living With Joint, Back or Nerve\u00A0Pain?",
    h1Accent: "Specialist Pain Relief Without Surgery.",
    sub: "Targeted, image-guided non-surgical treatments by specialist pain physicians, physiotherapists, clinical nutritionists and psychologists across 5 clinics in Bengaluru.",
    photo: {
      desktop: "/images/landing/chronic-pain/hero-desktop.jpg",
      phone: "/images/landing/chronic-pain/hero-phone.jpg",
      phoneClass: "object-[0%_50%]",
      alt: "A patient with joint, back, and nerve pain points highlighted in a clinic setting",
    },
    chips: heroChips,
    stats: standardHeroStats(),
  },

  whyUs,
  consultIncludes: CONSULT_INCLUDES.map((item) => {
    if (item.text === "Ultrasound scanning") {
      return {
        ...item,
        img: "/images/clinic/ultrasound-scanning-shoulder-square.webp",
        alt: "A clinician performing an ultrasound scan during a diagnostic evaluation",
      };
    }
    if (item.text === "Diagnosis and treatment recommendations") {
      return {
        ...item,
        img: "/images/clinic/consult-knee-model-square.webp",
        alt: "A doctor discussing treatment recommendations with an anatomical joint model",
      };
    }
    return item;
  }),
  treatments: {
    title: "Our Approach to Non-Surgical Pain Treatment",
    items: treatments,
  },
  conditions: {
    title: "Conditions we treat without surgery",
    intro:
      "From worn knee cartilage and slipped spinal discs to frozen shoulders and nerve pain, every plan starts with a specialist diagnosis and treats the root cause without open surgery.",
    items: conditions,
  },
  diagnosis: {
    title: "How We Diagnose the Root Cause of Your Pain",
    steps: diagnosisSteps,
  },
  comparison: comparisonRows,
  warnings: {
    title: "When to See a Pain Specialist Promptly",
    items: warnings,
  },
  doctors: pageDoctors,
  doctorVideos: adSafeVideos(uniqueCandidateVideos),
  awards: true,
  faqs,
  faqJsonLd: false,
  closing: {
    sub: "Book a consultation with our pain specialists at any of our 5 Bengaluru clinics for a clear diagnosis and a personalised non-surgical treatment plan.",
  },
}, []);
