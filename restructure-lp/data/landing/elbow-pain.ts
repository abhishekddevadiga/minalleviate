import { elbow } from "@/restructure-lp/data/conditionPages";
import { buildLandingRecord } from "./build";
import { RFA_PHOTO, UPPER_BODY_EXAM_PHOTO } from "./photos";

/**
 * Elbow pain in the v2 design, at /lp/elbow-pain/. Built from the canonical
 * /elbow-pain/ copy; see ./build.ts.
 *
 * The FAQ "Is PRP effective for elbow pain?" is left out by the build,
 * question and answer.
 */
export const elbowPainRecord = buildLandingRecord(elbow, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Grip or\u00A0Lift?", h1Accent: "Elbow Pain Relief Without Surgery." },
  // Nutrition and Clinical psychology take the real clinic photos of
  // ./shoulder-pain.ts, as the hip page has since 19 Nov 2026. The AI images
  // went on 25 Nov 2026: NMC clause 7.2 (6 Oct 2026) bans AI images in ads.
  treatmentImgs: {
    // The client sent no elbow X-ray. The user chose this scan screen (17 Nov 2026).
    "Image-guided injections": {
      img: "/images/clinic/igi-elbow-scan-square.webp",
      alt: "An ultrasound screen showing a scan of an elbow",
    },
    Physiotherapy: {
      // The clinic's own photo (sheet of 19 Nov 2026).
      img: "/images/clinic/physiotherapy-band-clinic-square.webp",
      alt: "A physiotherapist watching a patient pull a resistance band across the chest in a rehabilitation room",
    },
    // No RFA photo came for any region (25 Nov 2026), see ./photos.ts.
    "Radiofrequency ablation": RFA_PHOTO,
  },
  // The client's hero pair. Desktop: the 1971x798 banner cut at full height
  // to x1000..1971, the man in the middle. Phone: the client's portrait
  // version, uncut. At 100% his face is left of the quote card at 1440 and
  // 1024. Centred, the quote card covered it.
  heroPhoto: {
    desktop: "/images/landing/elbow-pain/hero-desktop.jpg",
    desktopClass: "object-[100%_50%]",
    phone: "/images/landing/elbow-pain/hero-phone.jpg",
    alt: "A man holding his elbow in pain, with the elbow joint highlighted",
  },
  // The client's photo for this slide (17 Nov 2026), until then the injection card.
  // The clinic's own photo (sheet of 19 Nov 2026).
  diagnosisPhoto: {
    img: "/images/clinic/consult-diagnosis-doctor-square.webp",
    alt: "A doctor in dark scrubs explaining a diagnosis to a patient across a desk, with a spine model beside them",
  },
  scanPhoto: {
    img: "/images/clinic/ultrasound-elbow-square.webp",
    alt: "A doctor holding an ultrasound probe to a patient's elbow, with the scan on the machine beyond",
  },
  // The shared step showed a leg, which the client flagged here (25 Nov 2026).
  stepPhotos: { "Physical Examination": UPPER_BODY_EXAM_PHOTO },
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
