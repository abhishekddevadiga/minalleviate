import { chronic } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";

/**
 * Chronic pain in the v2 design, at /lp/chronic-pain/. Built from the
 * canonical /chronic-pain/ copy; see ./build.ts.
 */
export const chronicPainRecord = buildLandingRecord(chronic, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Get Through the\u00A0Day?", h1Accent: "Chronic Pain Relief Without Surgery." },
  // The client's AI images for the physiotherapy, nutrition and psychology
  // cards, back on the client's request of 28 Oct 2026. NMC clause 7.2 (6 Oct
  // 2026) bans AI images in ads. The other cards are real (see ./build.ts).
  treatmentImgs: {
    // X-rays in place of the injection photo (17 Nov 2026): neck, spine, hip, wrist.
    "Image-guided injections": {
      img: "/images/clinic/igi-generic-xray-square.webp",
      alt: "Four X-rays taken during image-guided injections: the neck, the lower spine, the hip and the wrist",
    },
    Physiotherapy: {
      // The clinic's own photo (18 Nov 2026), in place of the AI image.
      img: "/images/clinic/physiotherapy-band-square.jpg",
      alt: "An Alleviate physiotherapist guiding a patient through a resistance-band exercise",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x970..1870, the woman in the middle. Phone: the client's square
  // version, held to its left edge so her face is right of the headline.
  // Centred, the white wash behind the headline lay over her face.
  // The client's generic ultrasound photo (17 Nov 2026), until then the injection card.
  scanPhoto: {
    img: "/images/clinic/ultrasound-generic-square.webp",
    alt: "A doctor holding an ultrasound probe to a patient's knee, with the scan on the machine beside her",
  },
  // Same photo as the back page (sheet of 19 Nov 2026).
  stepPhotos: {
    "Physical Examination": {
      img: "/images/clinic/diagnosis-physical-exam-square.webp",
      alt: "A doctor in dark scrubs pressing on the neck and shoulder of a patient lying on an examination couch",
    },
  },
  heroPhoto: {
    desktop: "/images/landing/chronic-pain/hero-desktop.jpg",
    phone: "/images/landing/chronic-pain/hero-phone.jpg",
    phoneClass: "object-[0%_50%]",
    alt: "A woman in a clinic with the painful places in her back, shoulder and joints highlighted",
  },
  fixes: [
    // Hero subhead.
    [
      "We combine regenerative therapies, physiotherapy, nutrition, and pain psychology",
      "We combine physiotherapy, nutrition, and pain psychology",
    ],
    // Condition card.
    ["treated with nerve blocks and regenerative therapy once", "treated with nerve blocks once"],
    // FAQ answer.
    [
      "image-guided injections, regenerative therapies, and structured rehabilitation",
      "image-guided injections and structured rehabilitation",
    ],
  ],
});
