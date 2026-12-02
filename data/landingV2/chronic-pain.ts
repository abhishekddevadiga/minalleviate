import { chronic } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Chronic pain in the v2 design, at /lp/chronic-pain/. Built from the
 * canonical /chronic-pain/ copy; see ./build.ts.
 */
export const chronicPainV2 = buildLandingV2(chronic, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Get Through the\u00A0Day?", h1Accent: "Chronic Pain Relief Without Surgery." },
  // The clinic's own photograph (scripts/build-clinic-photos.mjs): a wall sit,
  // general strength work rather than one joint. The other cards are shared
  // (see ./build.ts).
  treatmentImgs: {
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-wall-squat-square.webp",
      alt: "A physiotherapist watching a patient hold a wall sit with her arms out in front",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x970..1870, the woman in the middle. Phone: the client's square
  // version, held to its left edge so her face is right of the headline.
  // Centred, the white wash behind the headline lay over her face.
  heroPhoto: {
    desktop: "/images/lp-chronic/hero-desktop.jpg",
    phone: "/images/lp-chronic/hero-phone.jpg",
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
