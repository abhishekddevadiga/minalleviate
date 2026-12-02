/**
 * The RFA card of the seven treatment landing pages (review of 25 Nov 2026).
 *
 * Run:  node scripts/build-lp-rfa-room-nov25.mjs "<Clinic Images dir>" [outDir]
 *
 * No RFA photograph exists. The card showed the doctor at the C-arm from the
 * Sadashivanagar shoot, and every procedure frame of that shoot is the same
 * doctor over the same draped patient, so a new crop of it read as the same
 * picture. This is another room: the Whitefield procedure room, empty, the
 * table in front and the C-arm arch over it. No face, no poster, and no label
 * that can be read at 1000px (checked on the full-size crop).
 *
 * `box` is [left, top, size] in the source's pixels after the EXIF turn. The
 * name carries the date: next.config.mjs caches an image url for a year.
 * sharp drops EXIF unless asked.
 */
import path from "node:path";
import sharp from "sharp";

const [CLINIC, OUT_ARG] = process.argv.slice(2);
if (!CLINIC) throw new Error("usage: build-lp-rfa-room-nov25.mjs <Clinic Images dir> [outDir]");
const OUT = OUT_ARG ?? path.join(process.cwd(), "public", "images", "clinic");
/** The size of the cards beside it. The source square is 4000px, so never enlarged. */
const MAX = 1000;

const SRC = path.join(CLINIC, "Alleviate Whitefield", "DSC02425.JPG");
const [left, top, size] = [600, 0, 4000];
const input = await sharp(SRC).rotate().toBuffer();
await sharp(input)
  .extract({ left, top, width: size, height: size })
  .resize(MAX, MAX, { kernel: "lanczos3" })
  .webp({ quality: 80, effort: 6 })
  .toFile(path.join(OUT, "rfa-procedure-room-20261125-square.webp"));
console.log("DSC02425 -> clinic/rfa-procedure-room-20261125-square.webp");
