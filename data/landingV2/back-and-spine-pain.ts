import { checkedCms } from "./cmsGuard";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/landingV2-back-and-spine-pain.json";

import { back } from "@/data/conditionPages";
import { conditionLanes } from "@/data/conversion";
import { buildLandingV2, campaignRecord } from "./build";

/**
 * Back and spine pain in the v2 design, at /lp/back-and-spine-pain/. Built
 * from the canonical /back-and-spine-pain/ copy; see ./build.ts.
 */
export const backAndSpinePainV2 = buildLandingV2(back, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Sit, Stand or\u00A0Bend?", h1Accent: "Back Pain Relief Without Surgery." },
  // The client's photo of 10 Nov 2026 ("use this as physio for back"): fine
  // needles in a seated patient's upper back and shoulder, a gloved hand at
  // the left. Cut to x185..625, y340..780 of the 960x1280 original, which
  // leaves out the patient's ear and face. The other cards are shared (see
  // ./build.ts).
  treatmentImgs: {
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-back-needling-square.webp",
      alt: "Fine needles placed in a patient's upper back and shoulder, with a clinician's gloved hand at the left",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1969, the man in the middle. Phone: the client's portrait
  // version, uncut.
  heroPhoto: {
    desktop: "/images/lp-back/hero-desktop.jpg",
    phone: "/images/lp-back/hero-phone.jpg",
    alt: "A man holding his lower back in pain, with the spine highlighted",
  },
  fixes: [
    // Condition cards.
    [
      "We use regenerative treatments, strengthening exercise, and non-intensive care.",
      "We use strengthening exercise and non-intensive care.",
    ],
    [
      "We use nerve blocks, radiofrequency, and regenerative therapies.",
      "We use nerve blocks and radiofrequency.",
    ],
  ],
});

/**
 * /lp-back-pain/: the same body under the campaign route's own tracking key
 * and its own headline.
 */
export const lpBackPainV2 = checkedCms(cms, "lpBackPainV2", campaignRecord(backAndSpinePainV2, {
  classicKey: "back-pain",
  lanes: {
    ...conditionLanes["back-and-spine-pain"],
    page: "lp-back-pain",
    waMessage: "Hi, I want to know more about non-surgical treatment for back pain.",
  },
}));
