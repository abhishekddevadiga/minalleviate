import { knee } from "@/restructure-lp/data/conditionPages";
import { conditionLanes } from "@/restructure-lp/data/conversion";
import { CONSULT_INCLUDES } from "@/restructure-lp/data/conversionContent";
import { buildLandingRecord, campaignRecord } from "./build";

/**
 * Knee pain in the v2 design, at /lp/knee-pain/. Built from the canonical
 * /knee-pain/ copy; see ./build.ts. Below is only what the knee page adds.
 */
export const kneePainRecord = buildLandingRecord(knee, {
  // The shoulder page's form: the symptom as a question, then the condition.
  headline: { h1Lead: "Struggling to Climb the\u00A0Stairs?", h1Accent: "Knee Pain Relief Without Surgery." },
  // The client's knee banner, 2063x762: a man on a clinic couch holding his
  // knee, in the right-hand third of an otherwise empty room. Both files are
  // cuts of it at full height. He fills that height, hair to shin, so neither
  // box can show him any smaller than this.
  //
  // All seven lp-knee files are mozjpeg quality 85, made from the client's
  // PNGs. A visitor never downloads them: /_next/image re-encodes each one to
  // AVIF. A smaller JPEG here does not make the page faster, and a lower
  // quality only makes that AVIF worse. Measured 2026-10-02.
  heroPhoto: {
    // Source x886..2063. With the position below, the quote card's left edge
    // lands just behind his ear at 1440 and at 1024 alike: his face shows in
    // the gap beside it, and the joint sits above the bottom-left card. The
    // top-left card lies on his hair and the bottom-left one on his shin,
    // because the frame has no room above his head to move him down into.
    desktop: "/images/landing/knee-pain/hero-desktop.jpg",
    desktopClass: "object-[67%_50%]",
    // Source x600..1580, cut just behind his ear. His face is right of the
    // headline. The knee is under it, at the height of the three cards, so
    // the only clear place for the joint is the strip to the right of them.
    // Held to the right edge, the cards covered most of the red highlight.
    // At 92% the frame moves about 30px to the right on a 390px phone: the
    // joint is in the strip, and the cut takes the back of his head and
    // leaves his brow, nose and beard. Further left the knee is clearer and
    // the face is not: 89% cuts through his eye.
    phone: "/images/landing/knee-pain/hero-phone.jpg",
    phoneClass: "object-[92%_50%]",
    alt: "A man sitting on a clinic couch holding his knee, with the knee joint highlighted in red",
  },
  // The clinic's own photographs (scripts/build-clinic-photos.mjs), and a
  // stock X-ray on the injection card. The physiotherapy card is a knee: a
  // therapy probe on the patient's knee.
  // The other cards are shared (see ./build.ts and ./shoulder-pain.ts).
  treatmentImgs: {
    // An X-ray in place of the injection photo (17 Nov 2026). The client has
    // no knee X-ray: a CC0 one from Wikimedia (scripts/build-igi-photos.mjs).
    "Image-guided injections": {
      img: "/images/stock/knee-xray-square.webp",
      alt: "An X-ray of the knee joint, front view",
    },
    Physiotherapy: {
      img: "/images/clinic/physiotherapy-knee-square.webp",
      alt: "A physiotherapist holding a therapy probe to the knee of a patient lying on a treatment couch",
    },
  },
  // The client's knee condition pictures (1254px originals, cut so the red pain
  // spot sits inside every card frame: square, 720/580, 16/10 and the phone
  // rail). Cards crop the middle, so a spot high in the frame needs a cut that
  // centres it. Iliotibial Band Syndrome has no picture yet and keeps its own.
  conditionImgs: {
    "Knee Osteoarthritis": "/images/landing/knee-pain/cond-knee-osteoarthritis.webp",
    "Knee Bursitis": "/images/landing/knee-pain/cond-knee-bursitis.webp",
    "Knee Tendonitis": "/images/landing/knee-pain/cond-knee-tendonitis.webp",
    "MCL & LCL Tear": "/images/landing/knee-pain/cond-mcl-and-lcl-tear.webp",
    "ACL & PCL Tear": "/images/landing/knee-pain/cond-acl-and-pcl-tear.webp",
    "Meniscal Tears": "/images/landing/knee-pain/cond-meniscal-tears.webp",
    "Chondromalacia Patella": "/images/landing/knee-pain/cond-chondromalacia-patella.webp",
    "Quadriceps Tendonitis": "/images/landing/knee-pain/cond-quadriceps-tendonitis.webp",
  },
  fixes: [
    // The WhatsApp opener. The canonical page leads with PRP; an ad page cannot.
    ["PRP treatment for knee pain", "non-surgical treatment for knee pain"],
    // Condition cards.
    [
      "We use regenerative therapies and physiotherapy to treat it without surgery.",
      "We treat it without surgery.",
    ],
    ["physical therapy, PRP, and stretching", "physical therapy and stretching"],
    ["guided exercises, taping, and regenerative injections", "guided exercises and taping"],
    ["braces, physical therapy, and PRP injections", "braces and physical therapy"],
    [
      "We combine regenerative injections and neuromuscular re-education.",
      "We combine injections and neuromuscular re-education.",
    ],
    ["treated with physical therapy and regenerative medicine", "treated with physical therapy"],
  ],
});

/**
 * /lp-knee-pain/: the same body under the campaign route's own tracking key
 * and its own headline.
 */
export const lpKneePainRecord = campaignRecord(kneePainRecord, {
  classicKey: "knee-pain",
  lanes: {
    ...conditionLanes["knee-pain"],
    page: "lp-knee-pain",
    // This route's opener named PRP too. It now reads as the back route's does.
    waMessage: "Hi, I want to know more about non-surgical treatment for knee pain.",
  },
  // The client's knee photo from the 29 Oct 2026 shoot, asked for on 2 Nov
  // 2026 for this slide. Cut square by hand from "Landing Page Images".
  // The ultrasound slide: the knee scan that was the injection card until 17 Nov 2026.
  consultIncludes: CONSULT_INCLUDES.map((item) =>
    item.text === "Diagnosis and treatment recommendations"
      ? {
          ...item,
          img: "/images/clinic/consult-knee-model-square.webp",
          alt: "A doctor explaining a model of the knee joint to a standing patient, with the ultrasound probe in his hand",
        }
      : item.text === "Ultrasound scanning"
        ? {
            ...item,
            img: "/images/clinic/ultrasound-guided-injection-knee-square.webp",
            alt: "A doctor holding an ultrasound probe to a patient's knee",
          }
        : item,
  ),
});
