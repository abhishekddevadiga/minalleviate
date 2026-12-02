// Turns the client-supplied press logos in resources/press-logos-raw/ into the
// white monochrome PNGs the dark "As Featured In" strip uses
// (components/home/FeaturedIn.tsx). Run from the repo root: node scripts/press-logos.mjs
import sharp from "sharp";

const RAW = "resources/press-logos-raw/";
const OUT = "public/images/";

/**
 * mode "light-bg": art is darker than a white background -> alpha = distance
 *   from white (works for black line art and saturated colour logos alike).
 * mode "dark-bg": art is brighter than a dark background -> alpha = luma above
 *   `threshold`.
 * keep: [top, bottom] fractions of the trimmed art to retain.
 */
async function mono(src, out, mode, keep = [0, 1], threshold = 150) {
  const { data, info } = await sharp(RAW + src)
    .flatten({ background: mode === "dark-bg" ? "#000000" : "#ffffff" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = info.width * info.height;
  const rgba = Buffer.alloc(px * 4);
  for (let i = 0; i < px; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    let a;
    if (mode === "light-bg") {
      // Distance from white, first 30 levels clipped: the supplied files carry a
      // faint grey "transparency" checkerboard baked into the pixels.
      a = Math.max(0, ((255 - Math.min(r, g, b) - 30) * 255) / 225);
    } else {
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      a = Math.max(0, Math.min(255, ((luma - threshold) * 255) / (255 - threshold)));
    }
    rgba.set([255, 255, 255, Math.round(a)], i * 4);
  }

  const trimmed = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .trim({ threshold: 10 })
    .toBuffer();
  const t = await sharp(trimmed).metadata();
  await sharp(trimmed)
    .extract({
      left: 0,
      top: Math.round(t.height * keep[0]),
      width: t.width,
      height: Math.round(t.height * (keep[1] - keep[0])),
    })
    .trim({ threshold: 10 })
    .toFile(OUT + out);
  const m = await sharp(OUT + out).metadata();
  console.log(out, m.width + "x" + m.height);
}

// resources/press-logos-raw/millennium.png produces nothing usable: it's a gold
// promo graphic (gold wordmark over a gold light-burst), so neither polarity
// isolates the wordmark and mono() can't make it black and white. The strip
// renders that name as text instead — add a mono() call here if a real logo file
// turns up.
// Big FM: blob only — the "fuel your life" tagline is illegible at strip size.
await mono("bigfm.png", "press-bigfm.png", "light-bg", [0, 0.82]);
// Times Group: the wordmark half. The crest above it turns to mush under 40px.
await mono("timesgroup.png", "press-timesgroup.png", "light-bg", [0.55, 1]);
await mono("timesofindia.png", "press-timesofindia.png", "light-bg");
