import { hip } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Hip pain in the v2 design, at /lp/hip-pain/. Built from the canonical
 * /hip-pain/ copy; see ./build.ts.
 */
export const hipPainV2 = buildLandingV2(hip, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Walk or Sit\u00A0Comfortably?", h1Accent: "Hip Pain Relief Without Surgery." },
  // The clinic's own photographs (scripts/build-clinic-photos.mjs). The
  // injection card: two doctors at an ultrasound-guided injection into the
  // side of a draped patient. Physiotherapy: a leg raise on an exercise ball,
  // which works the hip. The other cards are shared (see ./build.ts).
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/ultrasound-guided-injection-side-square.webp",
      alt: "Two doctors giving an ultrasound-guided injection into the side of a draped patient",
    },
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-hip-square.webp",
      alt: "A physiotherapist steadying an exercise ball as a patient lying on a couch raises one leg over it",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x900..1869, the woman in the middle. Phone: the client's portrait
  // version, uncut.
  heroPhoto: {
    desktop: "/images/lp-hip/hero-desktop.jpg",
    phone: "/images/lp-hip/hero-phone.jpg",
    alt: "A woman holding her hip in pain, with the hip joint highlighted",
  },
  // Both answers are about the flagged treatments. The first says what four
  // named therapies do, three of them flagged: without the names it claimed
  // the same for "non-surgical care". The second gives two recovery times, and
  // the longer one is for the flagged treatments: alone, the shorter one read
  // as the recovery time of every case.
  dropFaqs: ["Can hip pain be treated without surgery?", "How long does recovery take?"],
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
