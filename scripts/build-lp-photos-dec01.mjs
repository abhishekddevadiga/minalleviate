/**
 * The landing-page photos of the client's request of 1 Dec 2026 → square
 * images for the headache, neck and hand-and-wrist landing pages.
 *
 * Run:  node scripts/build-lp-photos-dec01.mjs "<drive dir>" [outDir]
 *
 * "<drive dir>" holds the client's Drive files as downloaded, one JPEG per
 * slot (headache-rfa.bin, hand-special-tests.bin ...). `box` is
 * [left, top, size] in the source's pixels AFTER the EXIF turn, as in
 * scripts/build-lp-photos-nov25.mjs. Outputs are at most 1000px, the size of
 * the cards beside them, and never enlarged.
 *
 * Several frames are photos of another hospital's X-ray screen or film. The
 * user asked for the best and largest section of each photo, even where an
 * overlay line (a name, an ID, a date) stays in the frame (1 Dec 2026).
 *
 * Every name carries the date: next.config.mjs caches an image url for a
 * year, so changed pixels need a new name. EXIF and XMP are dropped: sharp
 * does not copy metadata unless asked.
 */
import path from "node:path";
import sharp from "sharp";

const [DRIVE, OUT_ARG] = process.argv.slice(2);
if (!DRIVE) throw new Error("usage: build-lp-photos-dec01.mjs <drive dir> [outDir]");
const OUT = OUT_ARG ?? path.join(process.cwd(), "public", "images", "clinic");
const MAX = 1000;

const OUTPUTS = [
  // Headache, "Radiofrequency ablation" card ("RFA Headache.jpeg"): the
  // doctor holds the RF needle at the patient's head. Full width, cut just
  // above the patient's eyebrow, so no part of his face is in the frame.
  { out: "rfa-headache-square-20261201b", file: "headache-rfa.bin", box: [0, 320, 960] },
  // Neck, "Special Tests" step ("Electromyography (EMG).jpg", the photo of
  // the myofascial page). Square, below the blue mask at the top edge (the
  // patient's chin) and the blurred writing on the wall behind him.
  { out: "emg-electrodes-square-20261201b", file: "neck-special-tests.bin", box: [956, 0, 2732] },
  // Hand, "Ultrasound scanning" slide: a wrist X-ray on a viewer. Inside the
  // image strip only: the name, ID, dates and hospital sit in the corners.
  { out: "wrist-xray-front-square-20261201b", file: "hand-ultrasound-scanning.bin", box: [310, 0, 612] },
  // Hand, "Image-guided injections" card: a film of the wrist from the front
  // and the side on a light box. Above the strip with the patient's name,
  // ID, date and lab, and right of the "R" marker.
  { out: "wrist-xray-film-square-20261201b", file: "hand-image-guided-injections.bin", box: [0, 200, 720] },
  // Hand, "Physical Examination" step: a hand and wrist X-ray on a monitor.
  // Above the "R" marker and the line with the hospital name.
  { out: "hand-wrist-xray-screen-square-20261201b", file: "hand-physical-examination.bin", box: [0, 200, 960] },
  // Hand, "Special Tests" step: a C-arm frame of the wrist with the needle in
  // place. Inside the round image, so the study number, the dates, the zoom
  // label, the "C value" box and the disk-space line stay out.
  { out: "wrist-fluoroscopy-needle-square-20261201b", file: "hand-special-tests.bin", box: [0, 60, 963] },
];

for (const { out, file, box } of OUTPUTS) {
  const [left, top, size] = box;
  const input = await sharp(path.join(DRIVE, file)).rotate().toBuffer();
  await sharp(input)
    .extract({ left, top, width: size, height: size })
    .resize(Math.min(size, MAX), Math.min(size, MAX), { kernel: "lanczos3" })
    .webp({ quality: 80, effort: 6 })
    .toFile(path.join(OUT, `${out}.webp`));
  console.log(`${file} -> clinic/${out}.webp`);
}
