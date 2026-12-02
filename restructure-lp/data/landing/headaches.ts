import { headache } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { RFA_HEADACHE_PHOTO, UPPER_BODY_EXAM_PHOTO } from "./photos";

/**
 * Headaches in the v2 design, at /lp/headaches/. Built from the canonical
 * /headaches/ copy; see ./build.ts.
 */
export const headachesRecord = buildLandingRecord(headache, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Work Through a\u00A0Headache?", h1Accent: "Headache & Migraine Relief Without Surgery." },
  // The clinic's own photo (sheet of 19 Nov 2026).
  diagnosisPhoto: {
    img: "/images/clinic/consult-diagnosis-doctor-square.webp",
    alt: "A doctor in dark scrubs explaining a diagnosis to a patient across a desk, with a spine model beside them",
  },
  // Every card is a real photo since the client's headache folder of 25 Nov
  // 2026. Nutrition and Clinical psychology take the clinic photos of
  // ./shoulder-pain.ts, as the hip page does. NMC clause 7.2 (6 Oct 2026)
  // bans AI images in ads.
  treatmentImgs: {
    // The client's frame "Image-Guided-Injections-Headache": the needle at the
    // upper neck on the clinic's C-arm screen. Cut square inside the X-ray
    // circle, so the study number and date in the corners are gone.
    "Image-guided injections": {
      img: "/images/clinic/igi-headache-20261125-square.webp",
      alt: "An X-ray of the upper neck from the side, with the needle in place, taken during an image-guided injection",
    },
    // Posture work for the neck and shoulders, in place of the AI image.
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-shoulder-square.webp",
      alt: "A physiotherapist with a hand on a patient's shoulder as the patient sits on an exercise ball, arms crossed",
    },
    // The client's "RFA Headache" (1 Dec 2026), cut above the patient's face.
    "Radiofrequency ablation": RFA_HEADACHE_PHOTO,
  },
  // The shared steps showed a leg and an empty C-arm room.
  stepPhotos: {
    "Physical Examination": UPPER_BODY_EXAM_PHOTO,
    // The client's frame "Trigeminal Neuralgia": a needle at the base of the
    // skull on the C-arm screen. Cut square inside the circle, past the
    // machine's buttons and zoom label.
    "Imaging Studies": {
      img: "/images/clinic/imaging-headache-20261125-square.webp",
      alt: "An X-ray of the base of the skull from the side, with a needle in place",
    },
  },
  // The shared scan slide showed a foot. No head scan exists. The neck scan
  // of the seated patient was the same session as the Physical Examination
  // step, and the clinic's RFA poster could be read on it (review of 25 Nov
  // 2026). So the client's generic scan photo, as on the hip page: another
  // doctor, another room, no poster.
  scanPhoto: {
    img: "/images/clinic/ultrasound-generic-square.webp",
    alt: "A doctor holding an ultrasound probe beside the clinic's ultrasound machine",
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1969. At 75% the lit brain is left of the quote card at 1440,
  // and her face stays in the narrower box at 1024. Centred, the quote card
  // covered the brain. Phone: the client's portrait version, uncut.
  heroPhoto: {
    desktop: "/images/landing/headaches/hero-desktop.jpg",
    desktopClass: "object-[75%_50%]",
    phone: "/images/landing/headaches/hero-phone.jpg",
    alt: "A woman holding her head in pain, with the brain highlighted",
  },
  fixes: [
    // Condition card.
    [
      "preventive medication, occipital nerve blocks, PRP, and neuromodulation",
      "preventive medication, occipital nerve blocks, and neuromodulation",
    ],
    // FAQ answer.
    ["trigger point injections, PRP, radiofrequency ablation", "trigger point injections, radiofrequency ablation"],
  ],
});
