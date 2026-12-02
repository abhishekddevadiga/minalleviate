import { neck } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { NECK_SPECIAL_TESTS_PHOTO, RFA_PHOTO } from "./photos";

/**
 * Neck pain in the v2 design, at /lp/neck-pain/. Built from the canonical
 * /neck-pain/ copy; see ./build.ts.
 */
export const neckPainRecord = buildLandingRecord(neck, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Turn Your\u00A0Head?", h1Accent: "Neck Pain Relief Without Surgery." },
  // Nutrition and Clinical psychology take the real clinic photos of
  // ./shoulder-pain.ts, as the hip page has since 19 Nov 2026. The AI images
  // went on 25 Nov 2026: NMC clause 7.2 (6 Oct 2026) bans AI images in ads.
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/igi-neck-square.webp",
      alt: "An X-ray of the neck, taken during an image-guided injection",
    },
    // The clinic's own photo in place of the client's AI neck image of 29 Oct
    // 2026 (sheet of 25 Nov 2026): a stretch with one hand behind the head.
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-overhead-stretch-square.webp",
      alt: "A physiotherapist showing a patient an overhead stretch with a hand weight",
    },
    // No RFA photo came for any region (25 Nov 2026), see ./photos.ts.
    "Radiofrequency ablation": RFA_PHOTO,
  },
  // The shared first-visit photos show a leg and a bare scan screen
  // (29 Oct 2026). On 25 Nov 2026 the client pointed at both neck photos,
  // which showed one scene twice. The examination is another doctor and
  // another patient: hands on the neck and shoulder at the couch, as on the
  // back and hip pages. Since 1 Dec 2026 the test is the client's electrode
  // photo, in place of the scan of the seated patient.
  stepPhotos: {
    "Imaging Studies": {
      img: "/images/clinic/imaging-neck-square.webp",
      alt: "An X-ray of the neck with the needle in place",
    },
    "Physical Examination": {
      img: "/images/clinic/diagnosis-physical-exam-square.webp",
      alt: "A doctor in dark scrubs pressing on the neck and shoulder of a patient lying on an examination couch",
    },
    // The client's "Electromyography (EMG)" photo (1 Dec 2026).
    "Special Tests": NECK_SPECIAL_TESTS_PHOTO,
  },
  // The client asked to change this slide (25 Nov 2026). The shared one shows
  // the same desk and spine model as the Clinical History step.
  diagnosisPhoto: {
    img: "/images/clinic/consult-diagnosis-doctor-square.webp",
    alt: "A doctor in dark scrubs explaining a diagnosis to a patient across a desk, with a spine model beside them",
  },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the man in the middle. Phone: the client's portrait
  // version, uncut. At 100% his face is left of the quote card at 1440 and
  // 1024. Centred, the quote card covered it.
  heroPhoto: {
    desktop: "/images/landing/neck-pain/hero-desktop.jpg",
    desktopClass: "object-[100%_50%]",
    phone: "/images/landing/neck-pain/hero-phone.jpg",
    alt: "A man holding the back of his neck in pain, with the neck highlighted",
  },
  fixes: [
    // Condition cards.
    [
      "We use image-guided cervical epidural injections, PRP, prolotherapy, and structured physiotherapy.",
      "We use image-guided cervical epidural injections and structured physiotherapy.",
    ],
    [
      "trigger point injections, facet injections, and prolotherapy",
      "trigger point injections, and facet injections",
    ],
  ],
});
