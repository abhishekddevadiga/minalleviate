/**
 * Shared extraction primitives for pulling article content out of the live
 * WordPress/Elementor site. Used by the scripts/migrate-*.mjs generators.
 *
 * Elementor pages are ~700KB of nested divs with the article buried in the
 * middle, wrapped in chrome that repeats on every page. Everything here exists
 * to find the article and nothing else; the non-obvious cases are commented at
 * the point they are handled.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ORIGIN = 'https://alleviatepainclinic.com';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const ENT = {
  '&#8217;': '’', '&#8216;': '‘', '&#8220;': '“', '&#8221;': '”',
  '&#8211;': '–', '&#8212;': '—', '&#038;': '&', '&amp;': '&', '&nbsp;': ' ',
  '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'", '&#8230;': '…', '&#8482;': '™',
  '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”', '&ndash;': '–', '&mdash;': '—',
};

export const decode = s => s
  .replace(/&#\d+;|&[a-zA-Z]+;/g, m => ENT[m] ?? (/^&#(\d+);$/.test(m) ? String.fromCharCode(+m.slice(2, -1)) : m))
  .replace(/ /g, ' ');

export const clean = s => decode(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

/** Strip the chrome Elementor wraps every page in, leaving the article body. */
export const scrub = html => html
  .replace(/<(script|style|noscript|svg|iframe|form|select)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '');

/**
 * Split a fragment on <br> and block tags. Much of the source copy fakes lists
 * with "<br />• item" inside a single <p>, so those become real bullets.
 */
export function splitLines(frag) {
  return frag
    // A fragment cut mid-tag leaves an unterminated "<div id=…" that the
    // tag-stripper below can't match, so it would survive as visible text.
    .replace(/<[^>]*$/, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n• ')
    .replace(/<[^>]*>/g, '')
    .split('\n')
    .map(s => decode(s).replace(/\s+/g, ' ').trim())
    .filter(s => s.length > 1)
    .map(s => ({
      text: s.replace(/^[•●▪·‣–-]\s+/, '').trim(),
      bullet: /^[•●▪·‣–-]\s+/.test(s),
    }))
    .filter(l => l.text.length > 1);
}

/**
 * One block of copy reduced to a safe inline subset: emphasis and internal
 * links, nothing else.
 *
 * clean() strips every tag, which is right for a heading or a card label but
 * throws away the typography the clinic wrote into its own copy — 302 bold runs
 * across 40 pages, and almost all of them are the lead-in that makes a passage
 * scannable ("Purpose:", "Benefits:", "Nucleus Pulposus:", "Age:", "Trauma:").
 * Without them a section reads as an undifferentiated wall.
 *
 * Allowed tags are swapped for placeholders first, everything else is stripped,
 * the remaining text is decoded and re-escaped, and the placeholders are put
 * back last — so no source markup can survive except what is listed here, and a
 * stray "<" in the copy cannot open a tag.
 */
const INLINE_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
export function inlineHtml(frag) {
  if (!frag) return '';
  const keep = [];
  const hold = (html) => `\u0000${keep.push(html) - 1}\u0000`;
  let out = String(frag)
    .replace(/<[^>]*$/, '')
    // Outbound links are unwrapped whole — opening tag, closing tag and all —
    // so dropping the opening one cannot leave a stray "</a>" in the copy.
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, inner) => {
      const internal = /^\/(?!\/)/.test(href)
        || /^(?:https?:)?\/\/(?:www\.)?alleviatepainclinic\.com/i.test(href);
      return internal ? m : inner;
    })
    .replace(/<(strong|b)\b[^>]*>/gi, () => hold('<strong>'))
    .replace(/<\/(strong|b)>/gi, () => hold('</strong>'))
    .replace(/<(em|i)\b[^>]*>/gi, () => hold('<em>'))
    .replace(/<\/(em|i)>/gi, () => hold('</em>'))
    // Only links that stay on this site. An outbound one in migrated copy is
    // usually a citation the rebuild has no page for, and is left as text.
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>/gi, (m, href) => {
      const path = href.replace(/^(?:https?:)?\/\/(?:www\.)?alleviatepainclinic\.com/i, '') || '/';
      return hold(`<a href="${path.replace(/\/+$/, '')}/">`);
    })
    .replace(/<\/a>/gi, () => hold('</a>'))
    .replace(/<[^>]*>/g, ' ');
  out = decode(out).replace(/[&<>]/g, (c) => INLINE_ESC[c]);
  out = out.replace(/\u0000(\d+)\u0000/g, (m, i) => keep[+i]);
  // An empty pair left by the strip above would print as markup.
  return out
    .replace(/<(strong|em)>\s*<\/\1>/g, ' ')
    .replace(/<a href="[^"]*">\s*<\/a>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Linearise a fragment into ordered heading / paragraph / list-item blocks.
 *
 * Headings run to <h6> because this site uses that level for a real sub-heading:
 * the herniated-disc page names each procedure ("Epidural or Transforaminal
 * Injection", "Endoscopic Discectomy") in an <h6> and hangs its Purpose,
 * Procedure, Benefits and Ideal For underneath. Stopping at <h5> dropped 40 of
 * those across 11 pages and collapsed every procedure on the page into one
 * undifferentiated run of labels.
 *
 * With `images`, <img> is walked alongside the text so a figure keeps its place
 * in the document: on the source pages an anatomy or stage diagram sits directly
 * under the heading it illustrates ("Normal Knee", "Stages of Osteoarthritis
 * Knee"), and pulling them all into one rail loses which is which. Off by
 * default, because the generators that only want prose would otherwise start
 * emitting blocks they have no field to put.
 */
export function blocks(frag, { images = false } = {}) {
  const out = [];
  const re = images
    ? /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<li\b[^>]*>([\s\S]*?)<\/li>|<img\b[^>]*>/gi
    : /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<li\b[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = re.exec(frag))) {
    if (m[1]) out.push({ t: 'h', lvl: +m[1][1], text: clean(m[2]) });
    else if (m[3] !== undefined) {
      if (images) {
        // WordPress wraps an inline image in the paragraph it sits in
        // (class="alignnone wp-image-…"), and this branch would otherwise
        // swallow the whole <p> — tags and all — before the <img> branch below
        // ever saw it. Split the paragraph on its images so both survive.
        let last = 0;
        for (const im of m[3].matchAll(/<img\b[^>]*>/gi)) {
          const slice = m[3].slice(last, im.index);
          const before = splitLines(slice);
          for (const l of before) {
            out.push({ t: l.bullet ? 'li' : 'p', text: l.text, ...(before.length === 1 && !l.bullet ? { raw: slice } : {}) });
          }
          out.push({ t: 'img', tag: im[0], text: 'img' });
          last = im.index + im[0].length;
        }
        const rest = m[3].slice(last);
        const tail = splitLines(rest);
        for (const l of tail) {
          out.push({ t: l.bullet ? 'li' : 'p', text: l.text, ...(tail.length === 1 && !l.bullet ? { raw: rest } : {}) });
        }
      } else {
        // A <p> may hide a whole list behind <br />• separators. `raw` is only
        // set when the paragraph is a single run, because a split one no longer
        // corresponds to any one stretch of the source markup.
        const lines = splitLines(m[3]);
        for (const l of lines) {
          out.push({ t: l.bullet ? 'li' : 'p', text: l.text, ...(lines.length === 1 && !l.bullet ? { raw: m[3] } : {}) });
        }
      }
    } else if (m[4] !== undefined) out.push({ t: 'li', text: clean(m[4]), raw: m[4] });
    else out.push({ t: 'img', tag: m[0], text: 'img' });
  }
  return out.filter(b => b.t === 'img' || (b.text && b.text.length > 1));
}

/**
 * Any reference to a WordPress upload, in either the absolute form the source
 * emits or the root-relative form we store, as `/wp-content/uploads/…`.
 *
 * Two shapes have to be tolerated. The ordinary one is
 * `https://alleviatepainclinic.com/wp-content/uploads/…`. The other is a bug in
 * the source itself: ten og:image tags are missing the slash after the host and
 * read `https://alleviatepainclinic.comwp-content/uploads/…`, which parses as
 * the nonsense hostname `alleviatepainclinic.comwp-content`. Both normalise to
 * the same path here rather than being special-cased at each call site.
 */
const UPLOAD_RE = /(?:https?:\/\/(?:www\.)?alleviatepainclinic\.com\/?)?(wp-content\/uploads\/[^\s"'`)\\<>]+)/gi;

/**
 * Outbound links in the source that no longer resolve.
 *
 * The clinic renamed its YouTube channel and never updated the old site, so
 * @alleviatepainmanagement2656 is a 404 that fourteen migrated posts still link
 * to. Rewriting on the way in means the rebuild does not inherit a dead link
 * fourteen times over, and that re-running a migration cannot reintroduce it.
 *
 * Keep this to links that are provably dead, checked before adding — it edits
 * the client's published copy, which is not something to do on a hunch.
 */
const DEAD_LINKS = [
  [/https?:\/\/(?:www\.)?youtube\.com\/@alleviatepainmanagement2656/gi,
   'https://www.youtube.com/@alleviatepainclinic'],
];

/**
 * The general enquiry number the clinic retired, wherever the migrated copy
 * still prints it.
 *
 * Five articles and FAQ answers tell a reader in pain to call +91 9620244761.
 * That line is no longer the one answered, so the sentence is now an instruction
 * to dial a number that will not reach the clinic — the same class of defect as
 * the dead YouTube channel above, and fixed the same way, at the point of
 * extraction, so a re-run cannot put it back.
 *
 * Branch numbers are deliberately untouched. Copy that says "Call us at
 * 080 2361 4888" is naming Jayanagar, and that line still answers.
 */
const RETIRED_PHONE = [
  // The href first: the display rule below would otherwise rewrite the digits
  // inside "tel:+919620244761" and leave a dial string of "tel:080-25256878".
  [/tel:\+?919620244761/gi, 'tel:+918025256878'],
  [/(?:\+91[\s-]*)?9620[\s-]*244761/g, '080-25256878'],
];

/** Apply the DEAD_LINKS and RETIRED_PHONE rewrites to a blob of migrated HTML. */
export function reviveLinks(html) {
  let out = html ?? '';
  for (const [re, to] of DEAD_LINKS) out = out.replace(re, to);
  for (const [re, to] of RETIRED_PHONE) out = out.replace(re, to);
  return out;
}

/**
 * Normalise one upload URL to its root-relative path, so imagery is served from
 * `public/` instead of the old domain. Returns '' for anything that is not an
 * upload — callers use that to mean "no image".
 */
export function mediaUrl(u) {
  if (!u) return '';
  const m = new RegExp(UPLOAD_RE.source, 'i').exec(decode(u.trim()));
  return m ? '/' + m[1] : '';
}

/**
 * Cut the blog-and-testimonial rail off the tail of a migrated string.
 *
 * Elementor emits that rail inside the same <p> as the last paragraph of the
 * article, so closing the content window at "Video Spotlight" is not enough —
 * the final string still carries up to 2,700 characters of "Video Spotlight View
 * more videos Blog Surgery-Free Solutions … Words From Our Patients …" welded to
 * real clinical copy. It shipped on 27 sub-condition strings and 28 treatment
 * strings before this existed.
 *
 * Lives here rather than in one migration script because two of them hit it.
 */
const TAIL = /\s*Video\s*Spotlight\b[\s\S]*$/i;

/**
 * Trailing punctuation is only tidied when a tail was actually cut. Cutting the
 * rail off "…, Video Spotlight View more…" leaves a dangling comma that belongs
 * to the join, not the sentence — but a string that never carried the rail ends
 * however its author ended it. Stripping unconditionally rewrote the clinic's
 * own copy: "a patient-centered examination:" lost the colon introducing the
 * list beneath it, and the bullet "Inject the medication," lost the comma
 * continuing into the next step.
 */
export const untail = (s) => {
  const t = (s ?? '').trim();
  const cut = t.replace(TAIL, '');
  return cut === t ? cut : cut.replace(/[\s,;:\u2013-]+$/, '').trim();
};

/** Every distinct upload path referenced across the given blobs of text. */
export function uploadPaths(texts) {
  const out = new Set();
  for (const t of [].concat(texts)) {
    for (const m of t.matchAll(UPLOAD_RE)) out.add('/' + m[1]);
  }
  return out;
}

/* ------------------------------------------------------------------ media
 *
 * The condition migration worked these out first and kept them to itself; the
 * treatment migration needs every one of them, so they live here now. Both
 * bodies of pages are the same Elementor templates with different copy in them.
 */

/** An upload URL reduced to the root-relative path we serve it from, with
 *  WordPress's "-800x600" size suffix dropped so the original file is used. */
export const uploadPath = (raw) =>
  '/' + raw.replace(/.*?(wp-content\/uploads\/)/, '$1').replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1');

/**
 * Site furniture, identified by how often it appears.
 *
 * The logo, the NABH mark, the doctor strip and the award badges are on every
 * page; a diagram of a herniated disc is on one. Anything appearing on more than
 * `share` of the corpus is chrome. Frequency rather than a filename list,
 * because the filenames are "Group-1877.png".
 */
export function chromeImages(htmls, share = 2 / 3) {
  const freq = new Map();
  for (const h of htmls) {
    // Every textual mention of an upload, not only <img src>: the same asset
    // reaches a page through og:image, srcset and inline CSS as well, and a
    // tag-shaped count reads the logo as rare on the pages that only style it.
    const seen = new Set(
      [...h.matchAll(/wp-content\/uploads\/\d{4}\/\d{2}\/[^"'\s)\\]+\.(?:png|jpe?g|webp|gif)/gi)]
        .map(m => '/' + m[0].replace(/-\d{2,4}x\d{2,4}(\.\w+)$/, '$1')),
    );
    for (const u of seen) freq.set(u, (freq.get(u) || 0) + 1);
  }
  const cut = Math.max(2, Math.ceil(htmls.length * share));
  return new Set([...freq].filter(([, n]) => n >= cut).map(([u]) => u));
}

/**
 * The page's own patient reviews.
 *
 * Each page carries a "Words From Our Patients" slider of real Google reviews.
 * They sit below the article window, so the extractor never saw them. The name
 * lives in `.elementskit-author-name`, not a heading, which is why a
 * heading-shaped scrape comes back empty.
 */
export function pageReviews(rawHtml) {
  const at = rawHtml.indexOf('Words From Our Patients');
  if (at < 0) return [];
  const out = [];
  const seen = new Set();
  for (const c of rawHtml.slice(at, at + 40000).split('elementskit-single-testimonial-slider').slice(1)) {
    const quote = clean((c.match(/elementskit-commentor-content"?[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '');
    const name = clean((c.match(/elementskit-author-name"?[^>]*>([\s\S]*?)<\/strong>/) || [])[1] || '');
    if (quote.length < 40 || seen.has(quote.slice(0, 60))) continue;
    seen.add(quote.slice(0, 60));
    out.push({ name: name || 'Patient', quote });
  }
  return out;
}

/**
 * The page's own hero artwork, taken from the band around the page title.
 *
 * `at` is the title offset the caller already resolved — some pages ship the
 * title as an <h2> with no <h1> anywhere, and searching for <h1> here
 * independently found nothing and silently fell back to a curated substitute.
 */
export function heroImage(rawHtml, chrome, at) {
  if (at < 0) return null;
  const band = rawHtml.slice(Math.max(0, at - 8000), at + 6000);
  for (const m of band.matchAll(/<img[^>]*?(?:data-src|src)="([^"]*wp-content\/uploads\/[^"]+)"/gi)) {
    const src = uploadPath(m[1]);
    if (!chrome.has(src) && isArtwork(src)) return src;
  }
  return null;
}

/**
 * Whether a mirrored upload is a picture rather than a rule or a spacer.
 *
 * Elementor decorates a heading with thin graphics that are <img> like any
 * other — /nutrition opened with a 117x19 divider, which the hero then rendered
 * as the page's artwork, blown up to nineteen pixels of stripe beside the title.
 * Anything under 120px on its short side, or more than about 3:1 either way, is
 * furniture. Checked against the file, not the markup, because the markup's
 * width/height attributes are the display size and often absent.
 *
 * A file we have not mirrored yet passes: it is fetched on the next media run
 * and judged then, which is better than dropping artwork for not being on disk.
 */
export function isArtwork(src) {
  const file = path.join(ROOT, 'public', src.replace(/^\//, ''));
  if (!fs.existsSync(file)) return true;
  try {
    const { width, height } = imageSizeSync(file);
    if (!width || !height) return true;
    const ratio = width / height;
    return Math.min(width, height) >= 120 && ratio <= 3.2 && ratio >= 0.3;
  } catch {
    return true;
  }
}

/**
 * Video ids, in page order.
 *
 * Elementor keeps them in its settings JSON ("youtube_url"), not in the rendered
 * markup — the page ships an empty placeholder div and hydrates it client-side —
 * so they are invisible to a DOM-shaped scrape.
 */
export function videoIds(rawHtml) {
  const flat = decode(rawHtml).replace(/\\\//g, '/');
  const out = [];
  for (const m of flat.matchAll(/"youtube_url":"([^"]+)"/g)) {
    const id = (m[1].match(/(?:v=|be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) || [])[1];
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

/**
 * Every child page linked from a hub grid, paired with its card artwork.
 *
 * Each card is one <a> wrapping both the link and the thumbnail, so the pair is
 * read out of that element rather than by position — a positional read is what
 * put a knee-ligament photo on the osteoarthritis card during the condition
 * pass. Keyed by the last path segment; the first card wins, so a grid that
 * links the same page twice cannot overwrite a good pairing with a bad one.
 */
export function cardImages(rawHtml, chrome = new Set(), seen = null) {
  const out = new Map();
  const re = /<a\b[^>]*href="(?:https?:\/\/(?:www\.)?alleviatepainclinic\.com)?\/([a-z0-9/-]+)\/"[^>]*>([\s\S]{0,1500}?)<\/a>/gi;
  for (const m of rawHtml.matchAll(re)) {
    const slug = m[1].split('/').filter(Boolean).pop();
    const img = /<img\b[^>]*?(?:data-src|src)="([^"]*wp-content\/uploads\/[^"]+)"/i.exec(m[2]);
    if (!slug || !img) continue;
    const src = uploadPath(img[1]);
    if (chrome.has(src)) continue;
    // `seen` collects every card image, including ones first-wins discards: the
    // regenerative hub links stem-cell therapy twice, under two different
    // thumbnails, and the second is still a card rather than a body diagram.
    seen?.add(src);
    if (out.has(slug)) continue;
    out.set(slug, { src, label: clean(m[2].replace(/<img\b[^>]*>/gi, '')) });
  }
  return out;
}

/**
 * sharp is async-only and this extractor is synchronous throughout, so
 * dimensions are read from the file header — PNG at byte 16, JPEG from the SOFn
 * marker, WebP from VP8X — a few dozen bytes rather than decoding the image.
 */
export function imageSizeSync(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const head = Buffer.alloc(65536);
    const read = fs.readSync(fd, head, 0, 65536, 0);
    if (head.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    }
    if (head[0] === 0xff && head[1] === 0xd8) {
      let i = 2;
      while (i < read - 9) {
        if (head[i] !== 0xff) { i++; continue; }
        const marker = head[i + 1];
        // SOF0-SOF15, skipping the four that are not frame headers.
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { height: head.readUInt16BE(i + 5), width: head.readUInt16BE(i + 7) };
        }
        i += 2 + head.readUInt16BE(i + 2);
      }
    }
    if (head.slice(0, 4).toString() === 'RIFF' && head.slice(8, 12).toString() === 'WEBP') {
      // VP8X carries the canvas size as two 24-bit little-endian values, minus one.
      if (head.slice(12, 16).toString() === 'VP8X') {
        return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 };
      }
    }
    return {};
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * One figure from an <img> tag, or null when it is site furniture.
 *
 * Alt text at source is the filename ("image 1035", "Group 1877"), useless to a
 * screen reader, so the heading the figure sits under is used instead.
 *
 * Real pixel dimensions are read off the mirrored file. Without them the figure
 * has to go in a fixed-height box, and a fixed box means a crop: these are
 * anatomy and stage diagrams whose whole content is the drawing, so cropping one
 * cuts the top off a spine. With width/height the page renders each at its own
 * aspect, and next/image still reserves the right space so nothing shifts.
 */
export function figureFrom(tag, chrome, heading, fallback) {
  const raw = (tag.match(/(?:data-src|src)="([^"]*wp-content\/uploads\/[^"]+)"/) || [])[1];
  if (!raw) return null;
  const src = uploadPath(raw);
  if (chrome.has(src)) return null;
  let alt = clean((tag.match(/alt="([^"]*)"/) || [])[1] || '');
  // "image 1035", "Group 1877", "image 955 1" — WordPress derives alt from the
  // filename, so a shape word followed only by digits is a filename.
  if (/^(image|group|frame|rectangle|mask group)[\s\-_\d]*$/i.test(alt)) alt = '';
  // Last resort is the page's own name: a figure in the lead section sits above
  // the first subheading, so there is nothing else to describe it with, and
  // dropping it for want of a caption loses a real diagram.
  alt = alt || heading || fallback || '';
  if (!alt) return null;
  const file = path.join(ROOT, 'public', src.replace(/^\//, ''));
  if (!fs.existsSync(file)) return { src, alt };
  try {
    const { width, height } = imageSizeSync(file);
    return width && height ? { src, alt, width, height } : { src, alt };
  } catch {
    return { src, alt };
  }
}

/**
 * Pull a FAQ accordion out of a page: one `.uc_ac_box` per item, question in
 * `.ue_heading_title`, answer in `.ue-item-text`.
 *
 * `from` is where to start looking. The mobile nav reuses the same widget, so
 * callers pass an index below the page title and the "Menu" item is discarded.
 *
 * Blog posts use the Astra article template rather than the Elementor page
 * layout, but the accordion widget is identical on both — which is why this is
 * shared rather than reimplemented in migrate-posts.mjs.
 */
/**
 * The body of one accordion item, bounded by the close of its own div.
 *
 * The answer used to be taken as everything from `ue-item-text` to the end of
 * the slice, which is only correct for items that have another item after them.
 * The *last* item in every accordion therefore swallowed whatever followed the
 * widget — on blog posts that is the prev/next nav, the comment form, the
 * booking form and the whole Astra sidebar, all of it printed as the answer to
 * the final FAQ on 108 posts and on the trapezius reference page. Counting div
 * depth stops exactly where the item does.
 */
function itemBody(chunk) {
  const at = chunk.search(/ue-item-text"[^>]*>/);
  if (at < 0) return '';
  const open = chunk.indexOf('>', at) + 1;
  const re = /<div\b|<\/div>/gi;
  re.lastIndex = open;
  let depth = 1, m;
  while ((m = re.exec(chunk))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return chunk.slice(open, m.index);
  }
  return chunk.slice(open);
}

/**
 * Remove the element carrying `marker` from a fragment, balanced-div counted.
 *
 * Used to lift a whole widget out of the article — the FAQ accordion, whose
 * answers are extracted separately and would otherwise appear twice. Slicing
 * from the marker to the end of the fragment would take everything after it
 * too, which is exactly the content this exists to preserve.
 */
export function cutWidget(frag, marker) {
  const hit = frag.search(marker);
  if (hit < 0) return frag;
  const open = frag.lastIndexOf('<div', hit);
  if (open < 0) return frag;
  const re = /<div\b|<\/div>/gi;
  re.lastIndex = frag.indexOf('>', open) + 1;
  let depth = 1, m;
  while ((m = re.exec(frag))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return frag.slice(0, open) + frag.slice(re.lastIndex);
  }
  return frag.slice(0, open);
}

export function parseAccordion(h, from = 0) {
  const out = [];
  const accStart = h.indexOf('uc_material_accordion', from);
  if (accStart < 0) return out;
  const nextAcc = h.indexOf('uc_material_accordion', accStart + 20);
  const foot = h.indexOf('<footer', accStart);
  const stop = Math.min(nextAcc > 0 ? nextAcc : Infinity, foot > 0 ? foot : Infinity, h.length);
  for (const chunk of h.slice(accStart, stop).split(/class="[^"]*uc_ac_box/).slice(1)) {
    const q = clean((chunk.match(/ue_heading_title"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '');
    const rawA = itemBody(chunk);
    if (!q || /^menu$/i.test(q)) continue;
    const lines = splitLines(rawA);
    const a = lines.filter(l => !l.bullet).map(l => l.text).join(' ').trim();
    const bullets = lines.filter(l => l.bullet).map(l => l.text);
    if (a || bullets.length) out.push({ q, a, bullets });
  }
  return out;
}

/**
 * A meta description built from the page's own opening copy, for the pages the
 * old site never gave one.
 *
 * Without a description Google writes its own from whatever it finds on the
 * page, which on a thin profile is often the nav. Taking the lead paragraph is
 * not as good as copy written for the purpose — the ones still worth writing by
 * hand are listed in the handoff — but it is honest, on-topic, and drawn from
 * the page it describes rather than invented.
 *
 * Cuts at a sentence end where one falls in range, otherwise at a word.
 */
export function leadDescription(source, max = 155) {
  const t = (Array.isArray(source) ? source.join(' ') : String(source || ''))
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  if (t.length <= max) return t;
  const window = t.slice(0, max + 1);
  const sentence = window.search(/[.!?](?=\s|$)(?!.*[.!?](?=\s|$))/s);
  if (sentence >= Math.floor(max * 0.55)) return window.slice(0, sentence + 1).trim();
  return window.slice(0, window.lastIndexOf(' ')).replace(/[,;:–—-]$/, '').trim() + '…';
}

/**
 * Wrap the bare text Elementor sometimes leaves inside a widget container.
 *
 * Its text-editor widget usually emits <p>, but not always: on five staff
 * profiles the whole biography sits as loose text directly inside
 * `<div class="elementor-widget-container">`, with no block tag around it.
 * blocks() reads headings, paragraphs and list items, so that copy was
 * invisible — Dr. Shabi Saiyad's page has three full paragraphs and the rebuild
 * published a name and a photograph.
 *
 * Only the run of text immediately after the opening tag is wrapped, and only
 * when it is long enough to be prose. Anything the widget wraps properly is
 * untouched, so this adds copy where there was none and changes nothing else.
 */
export function wrapBareWidgetText(frag) {
  return frag.replace(
    /(<div\b[^>]*\belementor-widget-container\b[^>]*>)([^<]{40,})/gi,
    (m, open, text) => (text.trim() ? `${open}<p>${text}</p>` : m),
  );
}

/** Nav/footer/CTA boilerplate that repeats on every page. */
const NOISE = [
  /^(home|conditions|treatments?|about us|contact us|blog|menu|our team|awards|media|book|search)$/i,
  /^(knee|shoulder|back|neck|hip|elbow|foot|hand|head)\s*(pain|& spine pain)?$/i,
  /wait[!’' ]*don.?t leave in pain/i,
  /^(video spotlight|surgery-free solutions|expert tips for pain management)$/i,
  /^(read more|know more|learn more|book (an )?appointment|call now|get in touch|submit|next|previous)$/i,
  /^(facebook|instagram|youtube|twitter|linkedin|whatsapp)$/i,
  /^\+?\d[\d\s\-()]{7,}$/,
  /^(copyright|all rights reserved|privacy|terms)/i,
  /alleviate pain clinic\s*$/i,
];
export const isNoise = t => t.length < 3 || NOISE.some(r => r.test(t));

/**
 * Pull the article out of one page. Returns
 * `{ path, metaTitle, metaDesc, h1, name, sections, faqs }`, where `name` is the
 * last breadcrumb crumb (the only place the page states its subject plainly —
 * the <h1> is a full SEO title) and `sections[0]` may be unheaded lead copy.
 */
export function extractPage(html, urlPath, { figures = false, chrome = new Set() } = {}) {
  const h = scrub(html);
  const rec = { path: urlPath };

  rec.metaTitle = clean((h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
  rec.metaDesc = decode(((h.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '')).trim();
  rec.h1 = clean((h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');

  // Content window: the page title up to whichever shared block comes first
  // after it. These markers also appear *before* the article (hidden nav,
  // JSON-LD), so every boundary is searched forward from `start`, never from 0.
  let start = h.search(/<h1\b/i);
  if (start < 0) {
    // Some pages ship the title as an <h2> with no <h1> anywhere. Match against
    // the slug, not the meta title — the two often differ ("…Pain Treatment…"
    // vs "…Pain Syndrome Treatment…").
    const key = urlPath.replace(/\/$/, '').split('/').pop().replace(/-/g, '');
    for (const m of h.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)) {
      if (clean(m[1]).toLowerCase().replace(/[^a-z0-9]/g, '').includes(key)) {
        start = m.index; rec.h1 = clean(m[1]); break;
      }
    }
    if (start < 0) throw new Error('no title heading found for ' + urlPath);
  }
  const after = (re) => {
    const i = h.slice(start).search(re);
    return i < 0 ? Infinity : start + i;
  };
  const end = Math.min(
    after(/Video\s*Spotlight/i),
    after(/Surgery-Free\s*Solutions/i),
    after(/<footer\b/i),
    after(/Wait!\s*Don.{0,8}t\s*Leave\s*in\s*Pain/i),
    // The testimonial slider. It used to fall outside the window on its own,
    // because the window stopped at the FAQ heading above it; now that the
    // accordion is cut out rather than truncating the page, this boundary has
    // to be stated. Distinctive enough to match nothing in real copy.
    //
    // Except on /testimonials, where the slider is not furniture wrapped around
    // the article — it *is* the article, and cutting here left the page with
    // its booking form and nothing else.
    /testimonial/i.test(urlPath) ? Infinity : after(/Words\s+From\s+Our\s+Patients/i),
    h.length,
  );
  // On some pages the FAQ accordion sits inside the article rather than after
  // it, and its answers would render a second time as loose body paragraphs.
  //
  // The window used to close at the FAQ heading to prevent that, which also
  // discarded everything published *after* the accordion — and several pages
  // put real copy there, in a text-editor widget of their own: the trapezius
  // reference page ends with a numbered bibliography (Simons & Travell, 1999;
  // Dommerholt, 2011), and seven procedure pages close on a "contact us today"
  // paragraph. Cutting out the widget itself keeps the answers out of the body
  // without throwing away what follows them.
  rec.faqs = parseAccordion(h, after(/FAQ/i));

  // Only an accordion we actually took FAQs out of is cut: those answers are
  // emitted separately and would otherwise render twice. Where the widget is
  // something else the copy stays in the body — /nutrition builds its three-step
  // "Book a consult / Get an assessment / Outcome evaluation" panel out of the
  // same widget, and an unconditional cut deleted it.
  const body = (rec.faqs.length
    ? cutWidget(h.slice(start, end), /uc_material_accordion/)
    : h.slice(start, end))
    // The heading that introduced the accordion has nothing left under it.
    .replace(/<h[2-5][^>]*>[^<]*FAQ[^<]*<\/h[2-5]>/gi, '');

  // The breadcrumb's last crumb names the subject on its own. Take it, then
  // drop the crumb list so it doesn't land in the body copy.
  rec.name = '';
  const deCrumbed = body.replace(/<ul[^>]*elementor-icon-list-items[^>]*>[\s\S]*?<\/ul>/gi, (m) => {
    if (!/>\s*Home\s*</.test(m)) return m;
    const crumbs = [...m.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(x => clean(x[1])).filter(Boolean);
    if (crumbs.length) rec.name = crumbs[crumbs.length - 1];
    return '';
  });

  // The crumb is only worth trusting when it actually names *this* page. Three
  // staff pages on the live site render a colleague's name in the breadcrumb —
  // Dr. Akhila's reads "Home / Our Team / Ms. Shreenidhi" — and since `name` is
  // what the profile prints as its heading and puts in the Person schema, that
  // published the wrong person under the wrong photo.
  //
  // Requiring a shared word with the slug is enough to catch it: across all 166
  // cached pages this rejects exactly those three and nothing else. It is
  // deliberately loose, because a legitimate crumb often restates the subject
  // rather than the slug ("Back & Spine Pain" for back-and-spine-conditions),
  // and it keeps the cases where the crumb is the *better* spelling — Dr.
  // Sitaara's h1 drops a vowel her breadcrumb gets right.
  if (rec.name) {
    const key = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const slug = urlPath.replace(/\/+$/, '').split('/').pop() || '';
    const crumb = key(rec.name);
    const names = slug.split('-').filter(w => w.length > 3);
    if (!(names.some(w => crumb.includes(w)) || crumb.includes(key(slug)) || key(slug).includes(crumb))) {
      rec.name = '';
    }
  }

  // Several pages open with prose before their first subheading, so an unheaded
  // lead section collects it instead of dropping it on the floor.
  const blank = () => (figures
    ? { heading: '', paragraphs: [], bullets: [], figures: [], body: [] }
    : { heading: '', paragraphs: [], bullets: [], body: [] });
  const sections = [blank()];
  let cur = sections[0];
  for (const b of blocks(wrapBareWidgetText(deCrumbed), { images: figures }).filter(x => x.t === 'img' || !isNoise(x.text))) {
    if (b.t === 'h') {
      if (b.lvl === 1) continue;
      cur = blank();
      cur.heading = b.text;
      // The source's own heading level, so a sub-heading is not set at the same
      // size as the section it sits inside. <h6> is a real sub-heading on these
      // pages — each procedure under "Treatment for Herniated Disc" is one —
      // and rendering it at the parent's size flattens the structure that was
      // just recovered.
      cur.level = b.lvl;
      sections.push(cur);
    } else if (b.t === 'img') {
      // Captioned with the heading it sits under, so a diagram keeps the label
      // the page gave it; the page title is the fallback for the lead section,
      // which by definition has no heading above it.
      const fig = figureFrom(b.tag, chrome, cur.heading, rec.h1);
      if (fig && !cur.figures.some(f => f.src === fig.src)) cur.figures.push(fig);
    } else {
      (b.t === 'li' ? cur.bullets : cur.paragraphs).push(b.text);
      // The same copy again, in the order it was published.
      //
      // paragraphs and bullets are two flat arrays, so a section holding
      // "Benefits:" + its list and "Ideal For:" + its list comes out as two
      // bare labels followed by one pooled run of items — every list divorced
      // from the line that introduces it. The herniated-disc page rendered ten
      // labels with nothing under them and eighteen unattributed bullets below.
      cur.body.push({ t: b.t === 'li' ? 'li' : 'p', text: b.text, raw: b.raw });
    }
  }

  // Much of the source sets out lists as plain paragraphs: a lead-in ending in
  // ":" followed by "Label: description" lines. Promote those runs to bullets.
  const LABELLED = /^[A-Z][A-Za-z0-9 ()'’&/,.-]{1,48}:\s+\S/;
  for (const s of sections) {
    const keep = [];
    let armed = false;
    for (const p of s.paragraphs) {
      if (armed && p.length < 400 && LABELLED.test(p)) { s.bullets.push(p); continue; }
      if (/:\s*$/.test(p)) armed = true;
      else if (!LABELLED.test(p)) armed = false;
      keep.push(p);
    }
    s.paragraphs = keep;
  }

  // Cut the blog/testimonial rail off every emitted string. The content window
  // already stops at "Video Spotlight", but Elementor puts that rail inside the
  // same <p> as the article's last paragraph, so the string itself still
  // carries it. Doing it here covers every generator that shares this function.
  const settle = (t) => reviveLinks(untail(t));
  for (const sec of sections) {
    sec.paragraphs = sec.paragraphs.map(settle).filter(Boolean);
    sec.bullets = sec.bullets.map(settle).filter(Boolean);
    // The promotion above moves a "Label: value" paragraph into bullets; mirror
    // that in the ordered copy so the two do not disagree about what is a list.
    const promoted = new Set(sec.bullets);
    sec.body = sec.body
      .map((x) => {
        const text = settle(x.text);
        // The emphasis and internal links the clinic wrote, kept only when the
        // block survived untail() whole — a trimmed string no longer matches
        // the markup it came from, and half a <strong> is worse than none.
        const html = x.raw ? reviveLinks(inlineHtml(x.raw)) : '';
        return {
          t: promoted.has(x.text) ? 'li' : x.t,
          text,
          ...(html && html !== text && clean(html) === text ? { html } : {}),
        };
      })
      .filter(x => x.text);
  }
  rec.sections = sections.filter(s => s.paragraphs.length || s.bullets.length || s.figures?.length);
  for (const f of rec.faqs) {
    f.q = reviveLinks(f.q);
    f.a = settle(f.a);
    if (f.bullets) f.bullets = f.bullets.map(settle).filter(Boolean);
  }
  rec.faqs = rec.faqs.filter(f => f.a || f.bullets?.length);
  return rec;
}

/** Fetch a page, caching the HTML under `cacheDir` so re-runs work offline. */
export async function loadPage(cacheDir, urlPath) {
  const file = path.join(cacheDir, urlPath.replace(/^\/|\/$/g, '').replace(/\//g, '__') + '.html');
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return fs.readFileSync(file, 'utf8');
  const res = await fetch(ORIGIN + urlPath, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${res.status} for ${urlPath}`);
  const html = await res.text();
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(file, html);
  return html;
}

/** Per-page coverage table. Watch THIN — it means extraction lost the article. */
export function report(rows) {
  console.log('page'.padEnd(56), 'sec', 'para', 'bull', 'faq');
  let thin = 0;
  for (const c of rows) {
    const paras = c.sections.reduce((a, s) => a + (s.paragraphs?.length || 0), 0);
    const bull = c.sections.reduce((a, s) => a + (s.bullets?.length || 0), 0);
    const isThin = !paras && !bull;
    if (isThin) thin++;
    console.log(
      (c.label ?? c.path).padEnd(56),
      String(c.sections.length).padStart(3), String(paras).padStart(4),
      String(bull).padStart(4), String(c.faqs.length).padStart(3),
      isThin ? '  <-- THIN' : '',
    );
  }
  console.log(`\n${rows.length} pages, ${thin} thin, ${rows.filter(c => !c.faqs.length).length} without FAQs`);
  return thin;
}
