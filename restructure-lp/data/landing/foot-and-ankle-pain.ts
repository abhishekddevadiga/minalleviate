import { footAnkle } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { RFA_PHOTO } from "./photos";

/**
 * Foot and ankle pain in the v2 design, at /lp/foot-and-ankle-pain/. Built
 * from the canonical /foot-and-ankle-pain/ copy; see ./build.ts.
 */
export const footAndAnklePainRecord = buildLandingRecord(footAnkle, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Walk or\u00A0Stand?", h1Accent: "Foot & Ankle Pain Relief Without Surgery." },
  // Nutrition and Clinical psychology take the real clinic photos of
  // ./shoulder-pain.ts, as the hip page has since 19 Nov 2026. The AI images
  // went on 25 Nov 2026: NMC clause 7.2 (6 Oct 2026) bans AI images in ads.
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/igi-foot-ankle-square.webp",
      alt: "Four X-rays of the ankle and foot, taken during an image-guided injection",
    },
    Physiotherapy: {
      // The clinic's own photo (sheet of 19 Nov 2026).
      img: "/images/clinic/physiotherapy-band-clinic-square.webp",
      alt: "A physiotherapist watching a patient pull a resistance band across the chest in a rehabilitation room",
    },
    // No RFA photo came for any region (25 Nov 2026), see ./photos.ts.
    "Radiofrequency ablation": RFA_PHOTO,
  },
  // The clinic's own photo (sheet of 19 Nov 2026).
  stepPhotos: {
    "Physical Examination": {
      img: "/images/clinic/diagnosis-ankle-exam-square.webp",
      alt: "A doctor in dark scrubs examining the ankle and leg of a patient lying on an examination couch",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1900. Phone: the client's portrait version. At 30% her face
  // is right of the headline and the ankle is right of the hero cards.
  // The clinic's own photo (sheet of 19 Nov 2026).
  diagnosisPhoto: {
    img: "/images/clinic/consult-diagnosis-desk-square.webp",
    alt: "A doctor in dark scrubs going over a plan on a tablet with a patient across a desk",
  },
  // The client asked to change the scan slide (25 Nov 2026). A still from the
  // clinic's own clip "Scanning.mp4" (at 8 s, before any caption): the scan of
  // the ankle, and the probe on the patient's ankle in the corner. The clip is
  // 464 px wide, which is twice the slide's width on a phone.
  scanPhoto: {
    img: "/images/clinic/ultrasound-foot-scan-20261125-square.webp",
    alt: "An ultrasound scan of an ankle on the clinic's screen, with the probe on the patient's ankle shown in the corner",
  },
  heroPhoto: {
    desktop: "/images/landing/foot-and-ankle-pain/hero-desktop.jpg",
    phone: "/images/landing/foot-and-ankle-pain/hero-phone.jpg",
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
