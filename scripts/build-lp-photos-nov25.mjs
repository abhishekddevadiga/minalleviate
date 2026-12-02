/**
 * The landing-page photos of the client's sheet of 25 Nov 2026 → square
 * images for the /lp/{condition}-treatment/ cards, steps and slides.
 *
 * Run:  node scripts/build-lp-photos-nov25.mjs "<client drive dir>" "<full shoot dir>" [outDir]
 *
 * "<client drive dir>" holds the sheet's folders (headache/, hand/, foot/ ...),
 * as downloaded. "<full shoot dir>" is the Sadashivanagar shoot, all 695
 * frames ("SLN_3654 (1).JPG"). `box` is [left, top, size] in the source's
 * pixels AFTER the EXIF turn, as in scripts/build-igi-photos.mjs.
 *
 * Fluoroscopy frames are cut inside the round image, so the monitor's study
 * number, date, buttons and zoom label stay off the page. Outputs are at most
 * 1000px, the size of the cards beside them, and never enlarged: the WhatsApp
 * frames are 700 to 800px across inside the circle.
 *
 * Every name carries the date: next.config.mjs caches an image url for a
 * year, so changed pixels need a new name. EXIF is dropped: sharp does not
 * copy metadata unless asked.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const [DRIVE, SHOOT, OUT_ARG] = process.argv.slice(2);
if (!DRIVE || !SHOOT) throw new Error("usage: build-lp-photos-nov25.mjs <client drive dir> <full shoot dir> [outDir]");
const OUT = OUT_ARG ?? path.join(process.cwd(), "public", "images", "clinic");
const MAX = 1000;

/**
 * The foot folder sent a clip, not a photo. 8 s in, the ankle scan is clear,
 * the inset shows the probe on the ankle, and no caption is on screen yet.
 */
const SCAN_CLIP_AT_S = "8";
const frameDir = mkdtempSync(path.join(tmpdir(), "lp-nov25-"));
const scanFrame = path.join(frameDir, "scanning-8s.png");
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", SCAN_CLIP_AT_S, "-i", path.join(DRIVE, "foot", "Scanning.mp4"), "-frames:v", "1", scanFrame]);

const OUTPUTS = [
  // The RFA card's crop of DSC04318 went the same day: it was the same scene
  // as the card it replaced. See scripts/build-lp-rfa-room-nov25.mjs.
  // Physical Examination where the shoot has no exam of the region. Cut
  // below the RFA poster on the wall, whose list of benefits is legible here.
  { out: "diagnosis-upper-limb-exam-20261125-square", file: path.join(SHOOT, "SLN_3654 (1).JPG"), box: [1700, 1500, 2532] },
  // Headache injections card: the needle at the upper neck, lateral view.
  { out: "igi-headache-20261125-square", file: path.join(DRIVE, "headache", "Image-Guided-Injections-Headache.jpeg"), box: [110, 282, 704] },
  // Headache Imaging Studies: a needle at the skull base. A phone photo of the screen.
  { out: "imaging-headache-20261125-square", file: path.join(DRIVE, "headache", "Trigeminal Neuralgia.jpeg"), box: [484, 0, 3024] },
  // The hand Special Tests contrast frame went the same day: its source is
  // unproven and it shows an injection (restructure-lp/data/landing/hand-and-wrist-pain.ts).
  // Foot scan slide: the scan with the probe inset, below the date on the screen.
  { out: "ultrasound-foot-scan-20261125-square", file: scanFrame, box: [0, 260, 464] },
];

for (const { out, file, box } of OUTPUTS) {
  const [left, top, size] = box;
  const input = await sharp(file).rotate().toBuffer();
  await sharp(input)
    .extract({ left, top, width: size, height: size })
    .resize(Math.min(size, MAX), Math.min(size, MAX), { kernel: "lanczos3" })
    .webp({ quality: 80, effort: 6 })
    .toFile(path.join(OUT, `${out}.webp`));
  console.log(`${path.basename(file)} -> clinic/${out}.webp`);
}
