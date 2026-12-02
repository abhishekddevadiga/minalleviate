import { back } from "@/restructure-lp/data/conditionPages";
import { conditionLanes } from "@/restructure-lp/data/conversion";
import { buildLandingRecord, campaignRecord } from "./build";

/**
 * Back and spine pain in the v2 design, at /lp/back-and-spine-pain/. Built
 * from the canonical /back-and-spine-pain/ copy; see ./build.ts.
 */
export const backAndSpinePainRecord = buildLandingRecord(back, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Sit, Stand or\u00A0Bend?", h1Accent: "Back Pain Relief Without Surgery." },
  // The client's AI images for the nutrition and psychology cards, back on
  // the client's request of 28 Oct 2026. NMC clause 7.2 (6 Oct 2026) bans AI
  // images in ads. The injections and radiofrequency cards are real, from
  // the shoot, and show the lower back (29 Oct 2026).
  // Physiotherapy: the client's photo (10 Nov 2026).
  treatmentImgs: {
    "Image-guided injections": {
      img: "/images/clinic/igi-back-square.webp",
      alt: "An X-ray of the lower spine, taken during an image-guided injection",
    },
    // Ask a doctor what the crossbar on the X-ray is before the ads run: if
    // it is metal from an old surgery, it does not belong on this page.
    "Radiofrequency ablation": {
      img: "/images/clinic/back-c-arm-screen-square.webp",
      alt: "An X-ray of the lower spine on the C-arm screen, with the treatment needles in place",
    },
    Physiotherapy: {
      // The client's photo of 10 Nov 2026, cut to x185..625, y340..780 of the
      // 960x1280 original so the patient's ear and face are out of the frame.
      img: "/images/clinic/physiotherapy-back-needling-square.webp",
      alt: "Fine needles placed in a patient's upper back and shoulder, with a clinician's gloved hand at the left",
    },
  },
  // The client's hero pair. Desktop: the 1969x799 banner cut at full height
  // to x1000..1969, the man in the middle. Phone: the client's portrait
  // version, uncut.
  // The shared first-visit photo shows a desk talk with no spine in it.
  stepPhotos: {
    "Imaging Studies": {
      img: "/images/clinic/imaging-back-mri-square.webp",
      alt: "MRI films of the whole spine side by side on a light box, in the sagittal view",
    },
    "Clinical History": {
      img: "/images/clinic/diagnosis-spine-model-square.webp",
      alt: "A doctor showing a model of the spine to a patient across her desk",
    },
    // The clinic's own photo (sheet of 19 Nov 2026), in place of the AI image.
    "Physical Examination": {
      img: "/images/clinic/diagnosis-physical-exam-square.webp",
      alt: "A doctor in dark scrubs pressing on the neck and shoulder of a patient lying on an examination couch",
    },
    // The client's two SI joint ultrasound screenshots (23 Nov 2026), cut to
    // the scan, without the black side bars. Both carry the client's own
    // labels, so they show a pair, one over the other.
    "Special Tests": {
      img: "/images/clinic/diagnosis-si-ligaments-wide.webp",
      alt: "An ultrasound of the sacroiliac joint with the posterior and interosseous SI ligaments outlined and named",
      imgs: [
        {
          img: "/images/clinic/diagnosis-si-ligaments-wide.webp",
          alt: "An ultrasound of the sacroiliac joint with the posterior SI ligament outlined in red and the interosseous SI ligament in yellow",
        },
        {
          img: "/images/clinic/diagnosis-si-joint-wide.webp",
          alt: "The same ultrasound with the PSIS, the sacroiliac joint and the sacrum named beside the two ligament lines",
        },
      ],
    },
  },
  heroPhoto: {
    desktop: "/images/landing/back-and-spine-pain/hero-desktop.jpg",
    phone: "/images/landing/back-and-spine-pain/hero-phone.jpg",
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
export const lpBackPainRecord = campaignRecord(backAndSpinePainRecord, {
  classicKey: "back-pain",
  lanes: {
    ...conditionLanes["back-and-spine-pain"],
    page: "lp-back-pain",
    waMessage: "Hi, I want to know more about non-surgical treatment for back pain.",
  },
});
