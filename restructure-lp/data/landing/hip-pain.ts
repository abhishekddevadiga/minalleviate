import { hip } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { RFA_PHOTO } from "./photos";

/**
 * Hip pain in the v2 design, at /lp/hip-pain/. Built from the canonical
 * /hip-pain/ copy; see ./build.ts.
 */
export const hipPainRecord = buildLandingRecord(hip, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Walk or Sit\u00A0Comfortably?", h1Accent: "Hip Pain Relief Without Surgery." },
  // The client's AI images for the nutrition and psychology cards, back on
  // the client's request of 28 Oct 2026. NMC clause 7.2 (6 Oct 2026) bans AI
  // images in ads. The other cards are real (see ./build.ts).
  // Physiotherapy: the client's shoot photo (4 Nov 2026).
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/igi-hip-square.webp",
      alt: "An X-ray of the hip joint, taken during an image-guided injection",
    },
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-wall-squat-hip-square.webp",
      alt: "A physiotherapist beside a patient who holds a wall squat against an exercise ball, hands on her hips",
    },
    // The client's sheet of 25 Nov 2026 asked for a new RFA photo (see ./photos.ts).
    "Radiofrequency ablation": RFA_PHOTO,
  },
  // The shared slide showed a foot scan, which the client asked to change on
  // this page (25 Nov 2026). No hip scan exists, so a scan with no region in
  // view: the probe in the doctor's hand, the machine behind her.
  scanPhoto: {
    img: "/images/clinic/ultrasound-generic-square.webp",
    alt: "A doctor holding an ultrasound probe beside the clinic's ultrasound machine",
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x900..1869, the woman in the middle. Phone: the client's portrait
  // version, uncut.
  heroPhoto: {
    desktop: "/images/landing/hip-pain/hero-desktop.jpg",
    phone: "/images/landing/hip-pain/hero-phone.jpg",
    alt: "A woman holding her hip in pain, with the hip joint highlighted",
  },
  // Both answers are about the flagged treatments. The first says what four
  // named therapies do, three of them flagged: without the names it claimed
  // the same for "non-surgical care". The second gives two recovery times, and
  // the longer one is for the flagged treatments: alone, the shorter one read
  // as the recovery time of every case.
  dropFaqs: ["Can hip pain be treated without surgery?", "How long does recovery take?"],
  stepPhotos: {
    "Imaging Studies": {
      img: "/images/clinic/imaging-hip-square.webp",
      alt: "A second X-ray of the hip joint",
    },
    // No "Neurological Assessment" here: the client queried the wall squat on
    // 25 Nov 2026, and it was a second wall squat after the physiotherapy card.
    // The shared strength and balance test (DiagnosisSteps STEP_ART) shows.
    // Same as the back page (sheet of 19 Nov 2026).
    "Physical Examination": {
      img: "/images/clinic/diagnosis-physical-exam-square.webp",
      alt: "A doctor in dark scrubs pressing on the neck and shoulder of a patient lying on an examination couch",
    },
  },
  fixes: [
    // Hero subhead.
    [
      "treatment path - using regenerative medicine to restore function",
      "treatment path to restore function",
    ],
    // Condition cards. The osteoarthritis card loses its treatment sentence
    // whole: three of its four treatments are flagged, and with them gone the
    // promise "to restore comfort without replacement surgery" stood on
    // viscosupplementation alone, which the canonical page does not say.
    [
      " We use PRP, prolotherapy, adipose-derived cell therapy, and viscosupplementation to restore comfort without replacement surgery.",
      "",
    ],
    [
      "physical therapy, anti-inflammatories, PRP, and ultrasound-guided injections",
      "physical therapy, anti-inflammatories, and ultrasound-guided injections",
    ],
    [
      "We combine targeted physiotherapy with regenerative injections.",
      "We combine targeted physiotherapy with injections.",
    ],
  ],
});
