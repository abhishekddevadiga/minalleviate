import { handWrist } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Hand and wrist pain in the v2 design, at /lp/hand-and-wrist-pain/. Built
 * from the canonical /hand-and-wrist-pain/ copy; see ./build.ts.
 */
export const handAndWristPainV2 = buildLandingV2(handWrist, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Grip, Type or\u00A0Write?", h1Accent: "Hand & Wrist Pain Relief Without Surgery." },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the woman in the middle. Phone: the client's portrait
  // version, uncut. At 75% her face is mostly left of the quote card at
  // 1440. Centred, the card covered it. At 100% she sat too far left.
  // The client's "image guided injections" photo (1 Dec 2026), cut above the
  // film's name strip (scripts/build-lp-photos-dec01.mjs). The -v2 and
  // -treatment pages show it too. This design has no first-visit photos, so
  // the client's other three hand photos are on those pages only.
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/wrist-xray-film-square-20261201b.webp",
      alt: "An X-ray film of a wrist from the front and from the side, on a light box",
    },
  },
  heroPhoto: {
    desktop: "/images/lp-hand-wrist/hero-desktop.jpg",
    desktopClass: "object-[75%_50%]",
    phone: "/images/lp-hand-wrist/hero-phone.jpg",
    alt: "A woman holding her wrist in pain, with the wrist bones highlighted",
  },
  // The answer warns of "permanent nerve damage". "permanent" is a flagged
  // word even in a warning, and the warning without it is a weaker one.
  dropFaqs: ["What happens if it's left untreated?"],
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
