import { neck } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Neck pain in the v2 design, at /lp/neck-pain/. Built from the canonical
 * /neck-pain/ copy; see ./build.ts.
 */
export const neckPainV2 = buildLandingV2(neck, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Turn Your\u00A0Head?", h1Accent: "Neck Pain Relief Without Surgery." },
  // The clinic's own photograph (scripts/build-clinic-photos.mjs): an
  // ultrasound scan of the side of the neck. The other cards are shared (see
  // ./build.ts). The shoot has no physiotherapy of the neck.
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/ultrasound-neck-scan-square.webp",
      alt: "A doctor scanning the side of a seated patient's neck with an ultrasound probe",
    },
  },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the man in the middle. Phone: the client's portrait
  // version, uncut. At 100% his face is left of the quote card at 1440 and
  // 1024. Centred, the quote card covered it.
  heroPhoto: {
    desktop: "/images/lp-neck/hero-desktop.jpg",
    desktopClass: "object-[100%_50%]",
    phone: "/images/lp-neck/hero-phone.jpg",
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
