/**
 * The client's image-guided-injection photographs (10 Nov 2026) → the
 * "Image-guided injections" card of each /lp/{condition}/ page.
 *
 * Run:  node scripts/build-igi-photos.mjs "<New Website dir>" [outDir]
 *
 * Every output is a square, 1000px, as the landing page treatment cards are
 * shown cover-cropped to a square. `box` is [left, top, size] in the source's
 * pixels AFTER the EXIF turn, so a phone photo is cut the way it looks.
 * Fluoroscopy frames are cut inside the round image so the monitor's own
 * overlay (study id, timestamp, buttons) is out of the card.
 * Names carry no hash: if you change an output's pixels, rename it too
 * (next.config.mjs caches an image url for a year).
 */
import path from "node:path";
import sharp from "sharp";

const SRC = process.argv[2];
const OUT = process.argv[3] ?? path.join(process.cwd(), "public", "images", "clinic");
if (!SRC) throw new Error("usage: build-igi-photos.mjs <New Website dir> [outDir]");
const SIZE = 1000;

/** One square cut from a source file. */
async function cut(file, [left, top, size]) {
  const input = await sharp(path.join(SRC, file)).rotate().toBuffer();
  return sharp(input).extract({ left, top, width: size, height: size }).resize(SIZE, SIZE).toBuffer();
}

const SINGLE = [
  { out: "igi-hip-square", file: "Hip/Targeted _ Image Guided Orthobiologics.jpeg", box: [50, 170, 880] },
  { out: "igi-back-square", file: "Back & Spine/Targeted _ Image Guided Orthobiologics.jpeg", box: [110, 270, 800] },
  { out: "igi-neck-square", file: "Neck/Cervical epidural for neck pain.jpeg", box: [60, 450, 880] },
  // The elbow page's "Ultrasound scanning" slide (17 Nov 2026). The client also
  // sent this file as "Elbow/Ultrasound scanning.jpeg", byte-equal. It was the
  // injection card until then: renamed, the pixels are the same.
  { out: "ultrasound-elbow-square", file: "Elbow/Targeted _ Image Guided Orthobiologics.jpeg", box: [0, 160, 960] },
  // The elbow injection card (17 Nov 2026). The client sent no elbow X-ray: the
  // user chose this scan screen. Its twin (10.39.24) was the Imaging Studies step.
  { out: "igi-elbow-scan-square", file: "Elbow/WhatsApp Image 2026-11-10 at 10.39.26 AM.jpeg", box: [100, 0, 960] },
  { out: "igi-hand-square", file: "Hand & Wrist/WhatsApp Image 2026-11-10 at 9.35.26 AM (4).jpeg", box: [0, 150, 963] },
  // "Imaging Studies" step of the first-visit section: the client's other frames.
  { out: "imaging-back-square", file: "Back & Spine/WhatsApp Image 2026-11-10 at 9.35.41 AM (1).jpeg", box: [10, 270, 780] },
  // The back page's Imaging Studies card (16 Nov 2026): the lightbox photo, cut to the MRI sheet's sagittal frames, 3930,1330 of 7008x4672. Clear of the centre's name line and the patient label. Quality 78 where the rest use 82.
  { out: "imaging-back-mri-square", file: "Back & Spine/Image-Guided (Spine_Back).JPG", box: [3930, 1330, 2100], quality: 78 },
  { out: "imaging-hip-square", file: "Hip/WhatsApp Image 2026-11-10 at 9.35.52 AM.jpeg", box: [60, 230, 840] },
  { out: "imaging-neck-square", file: "Neck/Cervical epidural for neck pain.jpg", box: [0, 430, 840] },
  { out: "imaging-hand-square", file: "Hand & Wrist/WhatsApp Image 2026-11-10 at 9.35.26 AM.jpeg", box: [0, 0, 900] },
  // The chronic pain page's "Ultrasound scanning" slide (17 Nov 2026), until then its injection card.
  { out: "ultrasound-generic-square", file: "Generic/ultra-sound - generic.jpg", box: [400, 0, 2794] },
];

// Foot & ankle: four round frames, two views of the ankle and two of the foot.
const FOOT = [
  ["Foot & Ankle/Targeted _ Image Guided Orthobiologics-ankle.jpeg", [42, 213, 570]],
  ["Foot & Ankle/Targeted _ Image Guided Orthobiologics-ankle.jpeg", [710, 213, 570]],
  ["Foot & Ankle/Targeted _ Image Guided Orthobiologics-foot.jpeg", [6, 242, 540]],
  ["Foot & Ankle/Targeted _ Image Guided Orthobiologics-foot.jpeg", [575, 242, 540]],
];

const webp = { quality: 82 };
const DIAG_BOX = {
  shoulder: [0, 700, 7008],
  generic: [0, 900, 7008],
  elbowA: [90, 0, 1100],
  elbowB: [90, 0, 1100],
};
for (const { out, file, box, quality } of SINGLE) {
  await sharp(await cut(file, box)).webp(quality ? { quality } : webp).toFile(path.join(OUT, `${out}.webp`));
  console.log(out);
}
const half = SIZE / 2;
const tiles = await Promise.all(
  FOOT.map(async ([file, box]) => sharp(await cut(file, box)).resize(half, half).toBuffer()),
);
await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#000" } })
  .composite(tiles.map((input, i) => ({ input, left: (i % 2) * half, top: Math.floor(i / 2) * half })))
  .webp(webp)
  .toFile(path.join(OUT, "igi-foot-ankle-square.webp"));
console.log("igi-foot-ankle-square");

// The injection card of the generic pages (chronic pain, /lp/pain-*), 17 Nov
// 2026: four of the X-rays above, neck and spine over hip and wrist.
const GENERIC = ["igi-neck-square", "igi-back-square", "igi-hip-square", "igi-hand-square"];
const xrays = await Promise.all(
  GENERIC.map((name) => sharp(path.join(OUT, `${name}.webp`)).resize(half, half).toBuffer()),
);
await sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: "#000" } })
  .composite(xrays.map((input, i) => ({ input, left: (i % 2) * half, top: Math.floor(i / 2) * half })))
  .webp(webp)
  .toFile(path.join(OUT, "igi-generic-xray-square.webp"));
console.log("igi-generic-xray-square");

// Not made here: images/stock/knee-xray-square.webp, the knee injection card
// (17 Nov 2026). The client has no knee X-ray, and the user asked for one from
// the internet: "X-ray of a normal knee by anteroposterior projection.jpg" by
// Mikael Häggström, CC0, on Wikimedia Commons (1067x1913). Cut at
// [140, 480, 920] to 1000px, webp quality 82. Not the clinic's photo, so it
// lives outside images/clinic/.
