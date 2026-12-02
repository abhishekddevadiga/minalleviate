import { handWrist } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { HAND_PHOTOS, RFA_PHOTO } from "./photos";

/**
 * Hand and wrist pain in the v2 design, at /lp/hand-and-wrist-pain/. Built
 * from the canonical /hand-and-wrist-pain/ copy; see ./build.ts.
 */
export const handAndWristPainRecord = buildLandingRecord(handWrist, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Grip, Type or\u00A0Write?", h1Accent: "Hand & Wrist Pain Relief Without Surgery." },
  // Nutrition and Clinical psychology take the real clinic photos of
  // ./shoulder-pain.ts, as the hip page has since 19 Nov 2026. The AI images
  // went on 25 Nov 2026: NMC clause 7.2 (6 Oct 2026) bans AI images in ads.
  treatmentImgs: {
    // The client's "image guided injections" photo (1 Dec 2026).
    "Image-guided injections": HAND_PHOTOS.injections,
    // The clinic's own photo in place of the AI one (25 Nov 2026): the
    // patient grips a resistance band in both hands. The chronic pain page
    // has it too.
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-band-square.jpg",
      alt: "An Alleviate physiotherapist guiding a patient through a resistance-band exercise",
    },
    // No RFA photo came for any region (25 Nov 2026), see ./photos.ts.
    "Radiofrequency ablation": RFA_PHOTO,
  },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the woman in the middle. Phone: the client's portrait
  // version, uncut. At 75% her face is mostly left of the quote card at
  // 1440. Centred, the card covered it. At 100% she sat too far left.
  heroPhoto: {
    desktop: "/images/landing/hand-and-wrist-pain/hero-desktop.jpg",
    desktopClass: "object-[75%_50%]",
    phone: "/images/landing/hand-and-wrist-pain/hero-phone.jpg",
    alt: "A woman holding her wrist in pain, with the wrist bones highlighted",
  },
  // The answer warns of "permanent nerve damage". "permanent" is a flagged
  // word even in a warning, and the warning without it is a weaker one.
  dropFaqs: ["What happens if it's left untreated?"],
  // The client named both photos (1 Dec 2026). Imaging Studies takes the
  // shared C-arm photo: its hand X-ray (imaging-hand-square) is the same
  // screen as the Physical Examination photo, so it would show twice.
  stepPhotos: {
    "Physical Examination": HAND_PHOTOS.exam,
    "Special Tests": HAND_PHOTOS.tests,
  },
  // The client asked to change both slides (25 Nov 2026). The scan slide is
  // the client's "ultrasound scanning" photo of 1 Dec 2026, a wrist X-ray.
  // The diagnosis slide was a spine model; this one shows no body region.
  scanPhoto: HAND_PHOTOS.scan,
  diagnosisPhoto: {
    img: "/images/clinic/consult-diagnosis-desk-square.webp",
    alt: "A doctor in dark scrubs going over a plan on a tablet with a patient across a desk",
  },
  fixes: [
    // Hero subhead.
    [
      "with a regenerative-first approach - PRP, prolotherapy, guided injections, physiotherapy, and ergonomic retraining - to restore",
      "with guided injections, physiotherapy, and ergonomic retraining to restore",
    ],
    // Condition cards.
    [
      "thumb bracing, ultrasound-guided injections, PRP, and prolotherapy",
      "thumb bracing, and ultrasound-guided injections",
    ],
    [
      "We offer regenerative injections, splinting, and rehabilitation - without surgery.",
      "We offer splinting and rehabilitation - without surgery.",
    ],
    // FAQ answer.
    ["PRP therapy, prolotherapy, nerve blocks, ultrasound-guided injections", "Nerve blocks, ultrasound-guided injections"],
  ],
});
