import { elbow } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Elbow pain in the v2 design, at /lp/elbow-pain/. Built from the canonical
 * /elbow-pain/ copy; see ./build.ts.
 *
 * The FAQ "Is PRP effective for elbow pain?" is left out by the build,
 * question and answer.
 */
export const elbowPainV2 = buildLandingV2(elbow, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Grip or\u00A0Lift?", h1Accent: "Elbow Pain Relief Without Surgery." },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the man in the middle. Phone: the client's portrait
  // version, uncut. At 100% his face is left of the quote card at 1440 and
  // 1024. Centred, the quote card covered it.
  heroPhoto: {
    desktop: "/images/lp-elbow/hero-desktop.jpg",
    desktopClass: "object-[100%_50%]",
    phone: "/images/lp-elbow/hero-phone.jpg",
    alt: "A man holding his elbow in pain, with the elbow joint highlighted",
  },
  fixes: [
    // Hero subhead.
    [
      "using regenerative therapies, precise image-guided injections, and physiotherapy",
      "using precise image-guided injections and physiotherapy",
    ],
    // Condition cards.
    [
      "We treat it with ultrasound-guided PRP and prolotherapy, bracing, and shockwave therapy.",
      "We treat it with bracing and shockwave therapy.",
    ],
    [
      "Treated with regenerative therapies, activity modification, and physiotherapy.",
      "Treated with activity modification and physiotherapy.",
    ],
  ],
});
