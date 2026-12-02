// Cuts the circular patient avatars used by the homepage hero
// (components/home/Hero.tsx) out of the 100,000+ patients collage. The collage
// is a grid of individual portraits, so each avatar is one cell of it.
// Run from the repo root: node scripts/patient-avatars.mjs
import sharp from "sharp";

const SRC = "public/images/happy-patients-100k-v2.webp";
const OUT = "public/images/";

// Squares in the 1122x1402 original, each centred on one patient's head and
// shoulders. Kept as data so a face can be re-framed without touching the code.
const faces = [
  { name: "patient-1", left: 449, top: 24, size: 208 },
  { name: "patient-2", left: 76, top: 264, size: 200 },
  { name: "patient-3", left: 893, top: 521, size: 208 },
  { name: "patient-4", left: 458, top: 850, size: 190 },
  { name: "patient-5", left: 811, top: 850, size: 190 },
  { name: "patient-6", left: 774, top: 32, size: 184 },
  { name: "patient-7", left: 105, top: 850, size: 190 },
  { name: "patient-8", left: 434, top: 1042, size: 190 },
];

for (const f of faces) {
  await sharp(SRC)
    .extract({ left: f.left, top: f.top, width: f.size, height: f.size })
    .resize(280, 280)
    .webp({ quality: 82 })
    .toFile(OUT + f.name + ".webp");
  console.log(f.name);
}
