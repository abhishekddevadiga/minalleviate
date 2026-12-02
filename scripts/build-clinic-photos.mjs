/**
 * The Sadashivanagar photo shoot (Oct 2026) → named site images.
 *
 * Run:  node scripts/build-clinic-photos.mjs "<Sadashivnagar - edited dir>" "<full shoot dir>"
 *
 * The client sent the shoot twice: 34 colour-graded frames ("DSC02251 copy.jpg")
 * and later all 695 frames, ungraded ("SLN_3343 (1).JPG"). Each frame is read
 * from the first directory that has it, so a graded copy wins where one exists.
 *
 * These replace AI-generated images: the NMC advertising guidelines of 6 Oct
 * 2026 (clause 7.2) ban AI-generated promotional images. Each output is named
 * by what it shows, not by the camera's file number, so the data files read
 * as what they put on the page.
 *
 * `box` is the part of the source to keep, as fractions of its width and
 * height: [left, top, width]. The height follows from the output's aspect.
 * Without a box the whole frame is kept and cover-resized.
 *
 * The names carry no content hash, unlike scripts/build-branch-images.mjs.
 * next.config.mjs caches an image url for a year, so if you change the
 * pixels of an output, give it a new name too.
 *
 * EXIF is dropped: sharp does not copy metadata unless asked.
 */

import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.join(process.cwd(), "public", "images", "clinic");

const DOCTOR = { w: 720, h: 900 }; // 4:5, the doctor cards are 360x440 and 360x380
const WIDE = { w: 1600, h: 1067 }; // 3:2, the frame the camera shot
const SQUARE = { w: 800, h: 800 }; // the landing page treatment cards
const PORTRAIT = { w: 1100, h: 1412 }; // beside the booking form, as consult-doctor-v2

const OUTPUTS = [
  // The client named the four doctors at the sign, in shoot order. Each box
  // centres the face and puts it a third of the way down, as the older
  // headshots do: the landing pages show only the top square, in a circle.
  { src: "DSC02251", out: "dr-tejaswini", size: DOCTOR, box: [0.336, 0.094, 0.52] },
  { src: "DSC02297", out: "dr-sitara", size: DOCTOR, box: [0.207, 0.061, 0.52] },
  { src: "DSC02781", out: "dr-shubha-v-hegde", size: DOCTOR, box: [0.306, 0.084, 0.52] },
  { src: "SLN_3582", out: "dr-swagatesh-bastia", size: DOCTOR, box: [0.48, 0.209, 0.52] },

  { src: "DSC02587", out: "consultation", size: WIDE },
  { src: "DSC02587", out: "consultation-portrait", size: PORTRAIT, box: [0.06, 0, 0.52] },
  { src: "SLN_3662", out: "sadashivanagar-team", size: WIDE },
  { src: "DSC03282", out: "prp-centrifuge", size: WIDE },
  { src: "DSC03897", out: "ultrasound-guided-procedure", size: WIDE },
  { src: "DSC03994", out: "ultrasound-guided-injection-square", size: SQUARE, box: [0, 0.2, 1] },
  { src: "DSC04349", out: "c-arm-guided-procedure", size: WIDE },
  { src: "DSC04349", out: "c-arm-guided-procedure-square", size: SQUARE, box: [0.05, 0, 0.667] },
  { src: "DSC03726", out: "knee-injection", size: WIDE },

  // The landing-page treatment cards (data/landingV2), from the full shoot,
  // Oct 2026. They replace the AI-generated card images. A card shows a body
  // region only on that region's page; the rest show none.
  { src: "SLN_3374", out: "body-composition-check-square", size: SQUARE, box: [0, 0.17, 1] },
  { src: "DSC02373", out: "consultation-talk-square", size: SQUARE, box: [0.167, 0, 0.667] },
  { src: "SLN_3422", out: "physiotherapy-room-square", size: SQUARE, box: [0.167, 0, 0.667] },
  { src: "SLN_3323", out: "physiotherapy-shoulder-square", size: SQUARE, box: [0.167, 0, 0.667] },
  { src: "SLN_3343", out: "physiotherapy-knee-square", size: SQUARE, box: [0.14, 0, 0.667] },
  { src: "SLN_3310", out: "physiotherapy-hip-square", size: SQUARE, box: [0.3, 0, 0.667] },
  { src: "SLN_3321", out: "physiotherapy-core-square", size: SQUARE, box: [0.167, 0, 0.667] },
  { src: "SLN_3409", out: "physiotherapy-wall-squat-square", size: SQUARE, box: [0, 0.15, 1] },
  { src: "SLN_3648", out: "ultrasound-neck-scan-square", size: SQUARE, box: [0, 0.17, 1] },
  { src: "DSC03800", out: "ultrasound-guided-injection-side-square", size: SQUARE, box: [0.167, 0, 0.667] },
  // The shoulder pages' "Physical Examination" step (28 Oct 2026): the doctor
  // with a probe on a seated patient's shoulder. The shared photo shows a leg.
  { src: "SLN_3641", out: "diagnosis-shoulder-exam-square", size: SQUARE, box: [0.08, 0.16, 0.8] },
  // The back and neck pages (29 Oct 2026, lp-card-photos/NECK-BACK-PICKS.md).
  // Back: a needle into the lower back under the C-arm, for the injections card.
  { src: "DSC04288", out: "back-injection-c-arm-square", size: SQUARE, box: [0.12, 0, 0.667] },
  // Back: the C-arm screen, the lumbar spine with the needles in, for the
  // radiofrequency card. The right image only: the left one has the study's
  // ID number over it.
  { src: "DSC04302", out: "back-c-arm-screen-square", size: SQUARE, box: [0.455, 0.17, 0.4] },
  // Back: "Clinical History", a doctor showing a spine model to a patient.
  { src: "DSC02878", out: "diagnosis-spine-model-square", size: SQUARE, box: [0.17, 0, 0.667] },
  // Neck: "Physical Examination", the doctor's probe on the side of the neck.
  { src: "SLN_3639", out: "diagnosis-neck-exam-square", size: SQUARE, box: [0, 0.12, 1] },
  // Neck: "Special Tests", the doctor scans the neck and points at the screen.
  { src: "SLN_3651", out: "diagnosis-neck-scan-square", size: SQUARE, box: [0.15, 0, 0.667] },
];

/** The first of `dirs` that holds the frame, graded copy first. */
async function findFrame(dirs, src) {
  for (const dir of dirs) {
    for (const name of [`${src} copy.jpg`, `${src} (1).JPG`, `${src} (1).jpg`]) {
      const file = path.join(dir, name);
      try {
        await access(file);
        return file;
      } catch {}
    }
  }
  throw new Error(`no frame ${src} in ${dirs.join(", ")}`);
}

async function build(srcDirs, { src, out, size, box }) {
  const file = await findFrame(srcDirs, src);
  // Rotate first so the box is in the frame as the camera held it.
  const oriented = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
  let img = sharp(oriented.data);
  if (box) {
    const { width: W, height: H } = oriented.info;
    const [left, top, width] = box;
    const w = Math.round(width * W);
    const h = Math.min(Math.round((w * size.h) / size.w), H - Math.round(top * H));
    img = img.extract({ left: Math.round(left * W), top: Math.round(top * H), width: w, height: h });
  }
  await img
    .resize(size.w, size.h, { fit: "cover", kernel: "lanczos3" })
    .webp({ quality: 80, effort: 6 })
    .toFile(path.join(OUT_DIR, `${out}.webp`));
  console.log(`${src} -> clinic/${out}.webp`);
}

const srcDirs = process.argv.slice(2);
if (!srcDirs.length) {
  console.error('usage: node scripts/build-clinic-photos.mjs "<edited dir>" ["<full shoot dir>"]');
  process.exit(1);
}
await mkdir(OUT_DIR, { recursive: true });
for (const o of OUTPUTS) await build(srcDirs, o);
