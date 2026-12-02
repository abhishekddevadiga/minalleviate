/**
 * Branch photography → site derivatives.
 *
 * The client supplied four raw shoots (Whitefield, Sadashivanagar, Jayanagar,
 * Dasarahalli) as 4–9k-wide camera JPEGs. This cuts them down to the four
 * shapes the site actually renders, in WebP.
 *
 * Run:  node scripts/build-branch-images.mjs <shoots-dir> [banners-dir]
 *       node scripts/build-branch-images.mjs --only <slug> <shoots-dir>
 *
 * `--only` builds one branch and merges it into the existing manifest. It
 * deletes nothing: the other branches' files stay, because their raw shoots
 * are not kept in the repo and a full run needs all of them.
 *
 * `banners-dir` holds the client's purpose-designed 1942×809 landing-page
 * banners, one per branch, under the original filenames in `bannerFile` below.
 * When present they become the desktop hero verbatim — see `heroFromBanner`.
 *
 * Indiranagar arrived later (Oct 2026) as a small set of finished photos, not
 * a raw shoot. Its entries are named by what they show (`name`), carry their
 * own alt text (`alt`), and it has a `thumb`: the photo for the small branch
 * cards, kept at its supplied 450px rather than enlarged.
 *
 * ── Why the crops are offset ────────────────────────────────────────────────
 * The hero scrim (components/ui/HeroBanner.tsx) is 94% opaque at x=0 and only
 * fully clears at x=92%, because the headline column runs to about half the
 * viewport. Anything left of ~65% is invisible behind it. Every one of these
 * shoots centres the ALLEVIATE sign in frame, so a plain centre crop buries the
 * one element that identifies the branch. `srcCrop` shaves the left edge off
 * first, which slides the sign into the visible right third; the cover-resize
 * then handles the aspect change.
 *
 * EXIF is dropped (sharp does not copy metadata unless asked). That is
 * deliberate and not incidental: three of the four shoots carry 2018 capture
 * dates, and camera files can carry GPS.
 */

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT_DIR = path.join(process.cwd(), "public", "images", "branch");
const MANIFEST = path.join(process.cwd(), "data", "branch-images.generated.json");

/**
 * Every output filename carries an 8-char hash of its own bytes.
 *
 * Without this, re-running the script writes new pixels to the SAME url — and
 * next.config.mjs sets `minimumCacheTTL: 31536000`, so a production build has
 * already told every browser that url is immutable for a year. Swapping a hero
 * then looks like nothing happened until the visitor clears their cache, which
 * is exactly the bug that hid the first banner swap. A content hash means new
 * pixels are always a new url, and stale ones simply stop being referenced.
 */
function hashed(name, ext, buf) {
  const h = createHash("sha256").update(buf).digest("hex").slice(0, 8);
  return `${name}.${h}${ext}`;
}

/** The four shapes the site renders a branch photo in. */
const SIZES = {
  // 2.4:1 banner behind the hero scrim. Matches hero-patients-v4.webp's ratio.
  // Only used when deriving a hero from the raw shoot; a supplied banner keeps
  // its native 1942×809 instead of being upscaled into fake resolution.
  hero: { w: 2400, h: 1000, quality: 80 },
  // Portrait for phones. The supplied banners are 2.4:1 and cannot fill a
  // portrait box without destroying the composition they were designed with —
  // and cropping one to portrait leaves a 629×809 region, too small for a 3×
  // phone. So each mobile portrait is cut from the SAME SCENE as that branch's
  // banner, taken from the original 4–9k camera file: the phone shows the same
  // room as the desktop banner, at full resolution.
  heroMobile: { w: 1106, h: 1422, quality: 78 },
  // The lead-capture split, beside the booking form.
  consult: { w: 1100, h: 1412, quality: 78 },
  // Gallery carousel cards render at 380×270; 1200×853 covers 3× displays.
  gallery: { w: 1200, h: 853, quality: 78 },
  // The small branch cards (clinic band, About page). Indiranagar's supplied
  // thumbnail is 450×300, so this is its size: no enlargement.
  thumb: { w: 450, h: 300, quality: 82 },
};

/**
 * `srcCrop` is fractional {left, top, width, height} applied before the resize.
 * `position` is sharp's cover gravity for whichever axis still needs cropping.
 */
const BRANCHES = {
  whitefield: {
    dir: "Alleviate Whitefield",
    // Reception + neon sign. Sign sits at ~48% of frame; trimming the right
    // quarter of the source pushes it to ~64%, clear of the scrim.
    bannerFile: "Landing Page Banner White field Clinic.png",
    hero: { file: "DSC02419", srcCrop: { left: 0, top: 0.06, width: 0.7, height: 0.88 } },
    heroMobile: { file: "DSC02433", position: "center" },
    consult: { file: "DSC02432", position: "center" },
    gallery: [
      "DSC02418", // reception, neon sign
      "DSC02433", // waiting lounge
      "DSC02422", // consultant board + seating
      "DSC02425", // procedure room, C-arm
      "DSC02427", // day-care ward
      "DSC02430", // consultation room
      "DSC02431", // examination couch
    ],
  },
  sadashivanagar: {
    dir: "Sadashivanagar",
    // Reception left, sofa and a second ALLEVIATE wall sign hard right — the
    // only shot in the delivery that is already right-weighted, so no trim.
    bannerFile: "Landing Page Banner Sadashivanagar Clinic.png",
    hero: { file: "DSC08923", srcCrop: { left: 0, top: 0.04, width: 1, height: 0.92 } },
    heroMobile: { file: "DSC08979", position: "center" },
    consult: { file: "DSC08932", position: "center" },
    gallery: [
      "DSC08979", // street exterior — the only exterior shot supplied anywhere
      "DSC08914", // waiting room
      "DSC08963", // reception
      "DSC08938", // treatment-room corridor
      "DSC08960", // procedure room, C-arm
      "DSC08966", // consultation room
      "DSC08978", // ultrasound exam room
      "DSC08947", // pharmacy
    ],
  },
  jayanagar: {
    dir: "Alleviate Jayanagar",
    // Wooden ALLEVIATE sign at ~52%; trimming the right fifth puts it at ~67%.
    // Source is already 16:9, so the crop is almost entirely horizontal, and the
    // trim also pushes the reception display left into the opaque zone.
    //
    // Three frames from this shoot are deliberately unused:
    //   DSC02447 — waiting chairs still in factory plastic wrap
    //   DSC02444 — reception display showing a patient's face
    //   DSC02446 — reception display showing patient before/after body photos
    // The last two need written patient consent before they can be published.
    bannerFile: "Landing Page Banner JayaNagar Clinic.png",
    hero: { file: "DSC02448", srcCrop: { left: 0, top: 0, width: 0.78, height: 1 } },
    heroMobile: { file: "DSC02446", position: "center" },
    consult: { file: "DSC02437", position: "center" },
    gallery: [
      "DSC02448", // reception, wooden ALLEVIATE sign
      "DSC02438", // slatted ceiling + treatment posters
      "DSC02435", // procedure room, C-arm wide
      "DSC02436", // procedure room, C-arm detail
      "DSC02437", // procedure room, table
    ],
  },
  dasarahalli: {
    dir: "Dasarahalli",
    bannerFile: "Landing Page Banner Dasarahalli Clinic.png",
    hero: { file: "DSC02976", srcCrop: { left: 0, top: 0, width: 0.78, height: 1 } },
    heroMobile: { file: "DSC02976", position: "center" },
    consult: { file: "DSC02986", position: "center" },
    gallery: [
      "DSC02976", // reception, wall logo
      "DSC02979", // corridor + consultation rooms
      "DSC02982", // waiting area
      "DSC02983", // day-care ward
      "DSC02985", // physiotherapy bays
      "DSC02986", // physiotherapy + assessment desk
    ],
  },
  indiranagar: {
    dir: "Indiranagar",
    // No banner and no raw shoot: the procedure room is the only frame wide
    // and sharp enough (4032px) for the 2400px hero. The band is cut below
    // the ceiling, so the table and the C-arm sit in the clear right third.
    hero: { file: "IMG_3985", srcCrop: { left: 0, top: 0.22, width: 1, height: 0.556 } },
    heroMobile: { file: "IMG_3985", position: "center" },
    consult: {
      file: "DSC_8727",
      position: "center",
      // The portrait cut loses the couch on the right, so the alt does too.
      alt: "Consultation room at Alleviate Indiranagar, with spine and knee models on the desk",
    },
    thumb: {
      file: "alleviate indiranagar (1)",
      alt: "Reception and waiting sofas at Alleviate Indiranagar, with the Alleviate sign on the wall",
    },
    gallery: [
      { file: "alleviate indira", name: "reception", alt: "Reception desk at Alleviate Indiranagar, with the Alleviate sign on the wall" },
      {
        file: "DSC_8727",
        name: "consultation-room",
        alt: "Consultation room at Alleviate Indiranagar, with spine and knee models on the desk and an examination couch",
      },
      {
        file: "IMG_3985",
        name: "procedure-room",
        alt: "Procedure room at Alleviate Indiranagar, with an operating table, a C-arm X-ray machine and an ultrasound machine",
      },
      { file: "DSC_8709", name: "recovery-room", alt: "Recovery room at Alleviate Indiranagar, with two beds" },
      {
        file: "DSC_8726",
        name: "physiotherapy-room",
        alt: "Physiotherapy room at Alleviate Indiranagar, with treatment couches, practice steps and an exercise bike",
      },
    ],
  },
};

/** Case-insensitive .JPG/.jpg lookup — the shoots mix both. */
async function resolveSource(dir, stem) {
  const files = await readdir(dir);
  const hit = files.find((f) => path.parse(f).name.toLowerCase() === stem.toLowerCase());
  if (!hit) throw new Error(`no source file for ${stem} in ${dir}`);
  return path.join(dir, hit);
}

async function derive(srcPath, outName, size, { srcCrop, position = "center" } = {}) {
  let img = sharp(srcPath).rotate(); // honour EXIF orientation before cropping

  if (srcCrop) {
    const { width, height } = await img.metadata();
    img = img.extract({
      left: Math.round(srcCrop.left * width),
      top: Math.round(srcCrop.top * height),
      width: Math.round(srcCrop.width * width),
      height: Math.round(srcCrop.height * height),
    });
  }

  const buf = await img
    .resize(size.w, size.h, { fit: "cover", position, kernel: "lanczos3" })
    .webp({ quality: size.quality, effort: 6 })
    .toBuffer();

  const file = hashed(outName, ".webp", buf);
  await writeFile(path.join(OUT_DIR, file), buf);
  return `/images/branch/${file}`;
}

/**
 * A supplied banner becomes the hero verbatim: no crop, no resize, only a
 * PNG→WebP transcode (1.5MB → ~150KB).
 *
 * These are already composed for this exact slot — 1942×809, subject on the
 * right, fading to flat cream on the left. That fade is why they beat a crop of
 * the raw shoot: the hero scrim darkens the left 62% for the headline, and a
 * flat panel under that copy reads cleaner than photographic detail would.
 */
async function heroFromBanner(bannerPath, outName) {
  const buf = await sharp(bannerPath).webp({ quality: 82, effort: 6 }).toBuffer();
  const file = hashed(outName, ".webp", buf);
  await writeFile(path.join(OUT_DIR, file), buf);
  return `/images/branch/${file}`;
}

async function main() {
  const args = process.argv.slice(2);
  const only = args[0] === "--only" ? args[1] : undefined;
  const [srcRoot, bannerRoot] = only ? args.slice(2) : args;
  if (!srcRoot || (only && !BRANCHES[only])) {
    console.error("usage: node scripts/build-branch-images.mjs [--only <slug>] <shoots-dir> [banners-dir]");
    process.exit(1);
  }

  await mkdir(OUT_DIR, { recursive: true });
  const manifest = only ? JSON.parse(await readFile(MANIFEST, "utf8")) : {};
  let count = 0;

  for (const [slug, cfg] of Object.entries(BRANCHES)) {
    if (only && slug !== only) continue;
    // Alt text by url, for the photos that carry their own (see Indiranagar).
    const alt = {};
    const dir = path.join(srcRoot, cfg.dir);

    // Desktop hero: the supplied banner when we have one, else a crop of the
    // shoot. `usedBanner` is reported so a missing banner is visible, not silent.
    const banner = bannerRoot && cfg.bannerFile ? path.join(bannerRoot, cfg.bannerFile) : null;
    const usedBanner = banner && existsSync(banner);
    const entry = { gallery: [] };

    entry.hero = usedBanner
      ? await heroFromBanner(banner, `${slug}-hero`)
      : await derive(await resolveSource(dir, cfg.hero.file), `${slug}-hero`, SIZES.hero, cfg.hero);
    count++;

    for (const role of ["heroMobile", "consult", "thumb"]) {
      const spec = cfg[role];
      if (!spec) continue;
      const src = await resolveSource(dir, spec.file);
      const suffix = role === "heroMobile" ? "hero-mobile" : role;
      entry[role] = await derive(src, `${slug}-${suffix}`, SIZES[role], spec);
      if (spec.alt) alt[entry[role]] = spec.alt;
      count++;
    }

    // A gallery entry is a bare file stem (numbered output) or
    // { file, name, alt } (output named by what it shows).
    for (const [i, g] of cfg.gallery.entries()) {
      const { file, name, alt: text } = typeof g === "string" ? { file: g } : g;
      const src = await resolveSource(dir, file);
      const url = await derive(src, `${slug}-${name ?? i + 1}`, SIZES.gallery, { position: "attention" });
      entry.gallery.push(url);
      if (text) alt[url] = text;
      count++;
    }

    if (Object.keys(alt).length) entry.alt = alt;
    manifest[slug] = entry;

    console.log(
      `${slug}: hero ${usedBanner ? "= supplied banner" : "cropped from shoot"}` +
        `, +2 portraits${cfg.thumb ? ", +thumb" : ""}, +${cfg.gallery.length} gallery`,
    );
  }

  // Drop anything no longer referenced — previous hashes, and roles or gallery
  // slots that have since been removed from the manifest above. Not with
  // --only: that run sees one branch and must not touch the others.
  let pruned = 0;
  if (!only) {
    const keep = new Set(
      Object.values(manifest)
        .flatMap((e) => [e.hero, e.heroMobile, e.consult, e.thumb, ...e.gallery])
        .filter(Boolean)
        .map((u) => path.basename(u)),
    );
    for (const f of await readdir(OUT_DIR)) {
      if (!keep.has(f)) {
        await rm(path.join(OUT_DIR, f));
        pruned++;
      }
    }
  }

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);

  console.log(`\n${count} files → public/images/branch/${pruned ? ` (${pruned} stale removed)` : ""}`);
  console.log(`manifest → ${path.relative(process.cwd(), MANIFEST)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
