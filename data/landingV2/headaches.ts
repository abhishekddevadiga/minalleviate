import { headache } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Headaches in the v2 design, at /lp/headaches/. Built from the canonical
 * /headaches/ copy; see ./build.ts.
 */
export const headachesV2 = buildLandingV2(headache, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Work Through a\u00A0Headache?", h1Accent: "Headache & Migraine Relief Without Surgery." },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1969. At 75% the lit brain is left of the quote card at 1440,
  // and her face stays in the narrower box at 1024. Centred, the quote card
  // covered the brain. Phone: the client's portrait version, uncut.
  // The client's "RFA Headache" photo (1 Dec 2026), cut above the patient's
  // face (scripts/build-lp-photos-dec01.mjs). The -v2 and -treatment pages
  // show it too.
  treatmentImgs: {
    "Radiofrequency ablation": {
      img: "/images/clinic/rfa-headache-square-20261201b.webp",
      alt: "A doctor in a mask and cap holding a radiofrequency needle at the head of a draped patient",
    },
  },
  heroPhoto: {
    desktop: "/images/lp-headaches/hero-desktop.jpg",
    desktopClass: "object-[75%_50%]",
    phone: "/images/lp-headaches/hero-phone.jpg",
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
