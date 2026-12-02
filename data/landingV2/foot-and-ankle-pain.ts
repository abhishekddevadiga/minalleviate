import { footAnkle } from "@/data/conditionPages";
import { buildLandingV2 } from "./build";

/**
 * Foot and ankle pain in the v2 design, at /lp/foot-and-ankle-pain/. Built
 * from the canonical /foot-and-ankle-pain/ copy; see ./build.ts.
 */
export const footAndAnklePainV2 = buildLandingV2(footAnkle, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Walk or\u00A0Stand?", h1Accent: "Foot & Ankle Pain Relief Without Surgery." },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1900. Phone: the client's portrait version. At 30% her face
  // is right of the headline and the ankle is right of the hero cards.
  heroPhoto: {
    desktop: "/images/lp-foot-ankle/hero-desktop.jpg",
    phone: "/images/lp-foot-ankle/hero-phone.jpg",
    phoneClass: "object-[30%_50%]",
    alt: "A woman sitting on a clinic couch holding her ankle, with the ankle highlighted",
  },
  // The answer is the clinic's heel-pain protocol, and the protocol is the two
  // flagged treatments. Without them it presented the add-ons (shockwave,
  // stretching, orthotics) as the treatment.
  dropFaqs: ["How do you treat chronic heel pain?"],
  fixes: [
    // Hero subhead.
    [
      "shockwave therapy, image-guided PRP and prolotherapy, orthotics, and rehabilitation",
      "shockwave therapy, orthotics, and rehabilitation",
    ],
    // Condition cards.
    [
      "We treat chronic cases with image-guided PRP and prolotherapy, shockwave therapy, stretching, and orthotics.",
      "We treat chronic cases with shockwave therapy, stretching, and orthotics.",
    ],
    [
      "shockwave therapy, image-guided regenerative injections, and progressive eccentric strengthening",
      "shockwave therapy and progressive eccentric strengthening",
    ],
    [
      "We use ultrasound-guided injections, PRP with prolotherapy, and footwear correction.",
      "We use ultrasound-guided injections and footwear correction.",
    ],
    [
      "Managed with bracing, prolotherapy to strengthen the ligaments, and balance retraining.",
      "Managed with bracing and balance retraining.",
    ],
    // FAQ answer.
    ["Physiotherapy, PRP, shockwave therapy", "Physiotherapy, shockwave therapy"],
  ],
});
