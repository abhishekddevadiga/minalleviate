/**
 * Regenerates data/innerConditions.ts from the live WordPress site.
 *
 *   node scripts/migrate-inner-conditions.mjs
 *
 * Fetches each sub-condition page (cached under .migration-cache/, so re-runs
 * are offline), pulls the article out of the Elementor markup, and writes the
 * typed data file. The generated file is committed — this script exists so the
 * migration is reproducible and reviewable, not because it runs at build time.
 *
 * It prints a per-page table of what it found. Watch the THIN column: a page
 * with no prose means the extractor lost the content window, not that the
 * source page is empty (though four of them genuinely are near-empty).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  untail, splitLines, blocks, chromeImages, figureFrom, heroImage,
  videoIds, pageReviews as reviews, imageSizeSync, inlineHtml, reviveLinks,
} from './lib/wp-extract.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.migration-cache', 'inner-conditions');
const ORIGIN = 'https://alleviatepainclinic.com';

// The 45 live sub-condition URLs, grouped by their WordPress hub slug.
const SOURCE = {
  'back-and-spine-conditions': [
    'degenerative-disc-disease', 'facet-joint-syndrome', 'herniated-discs', 'kyphosis',
    'low-back-pain-back-injury', 'lumbar-radiculopathy-sciatica', 'myofascial-pain-syndrome',
    'piriformis-syndrome', 'post-laminectomy-syndrome', 'sacroiliac-joint-dysfunction',
    'scoliosis', 'spinal-stenosis', 'spondylolisthesis', 'tail-bone-pain',
  ],
  'chronic-pain-conditions': ['chest-pain', 'fibromyagia', 'osteoporosis', 'peripheral-neuralgia', 'trigger-point'],
  'elbow-pain': ['golfers-elbow-medial-epicondylitis', 'tennis-elbow-lateral-epicondylitis'],
  'foot-and-ankle-pain': ['achilles-tendonitis', 'plantar-fascitis', 'retrocalcaneal-bursitis'],
  'hand-and-wrist-pain': ['carpal-tunnel-syndrome', 'de-quervains-tenosynovitis'],
  'headaches': ['migraines', 'trigeminal-neuralgia'],
  'hip-pain': ['hip-arthritis'],
  'knee-pain': [
    'acl-pcl-tear', 'arthritis', 'chondromalacia-patella', 'iliotibial-band-syndrome',
    'knee-bursitis', 'knee-osteoarthritis', 'knee-tendonitis-patellar-tendonitis',
    'mcl-lcl-tear-sprain', 'meniscal-tears', 'quadriceps-tendonitis',
  ],
  'neck-pain': ['cervical-facet-joint-syndrome', 'cervical-radiculopathy', 'neck-pain-injury'],
  'shoulder-pain': [
    'frozen-shoulder-adhesive-capsulitis', 'glenoid-labral-tears',
    'rotator-cuff-tendinopathy-tendonitis-tendinosis',
  ],
};

// Live hub slug -> rebuilt hub slug. Only these two were renamed.
const PARENT = {
  'back-and-spine-conditions': 'back-and-spine-pain',
  'chronic-pain-conditions': 'chronic-pain',
};

// Inner slug -> existing /public/images/cond-*.webp basename, where the two
// differ. Everything else matches on the slug directly.
const IMG_ALIAS = {
  'acl-pcl-tear': 'acl-and-pcl-tear',
  'chest-pain': 'chronic-chest-pain',
  'de-quervains-tenosynovitis': 'de-quervain-s-tenosynovitis',
  'fibromyagia': 'fibromyalgia',
  'frozen-shoulder-adhesive-capsulitis': 'frozen-shoulder',
  'golfers-elbow-medial-epicondylitis': 'golfer-s-elbow',
  'hip-arthritis': 'hip-osteoarthritis',
  'arthritis': 'knee-osteoarthritis',
  'knee-tendonitis-patellar-tendonitis': 'knee-tendonitis',
  'low-back-pain-back-injury': 'low-back-pain',
  'lumbar-radiculopathy-sciatica': 'lumbar-radiculopathy',
  'mcl-lcl-tear-sprain': 'mcl-and-lcl-tear',
  'migraines': 'migraine',
  'plantar-fascitis': 'plantar-fasciitis',
  'rotator-cuff-tendinopathy-tendonitis-tendinosis': 'rotator-cuff-injuries',
  'tennis-elbow-lateral-epicondylitis': 'tennis-elbow',
  'trigger-point': 'myofascial-trigger-points',
};

// Display names. The source breadcrumb supplies most of them; these override
// where it is absent, truncated, ambiguous out of context, or misspelt. Slugs
// are deliberately left alone so the live URLs keep working.
const NAME_OVERRIDE = {
  'degenerative-disc-disease': 'Degenerative Disc Disease',   // breadcrumb truncates to "Degenerative Disc"
  'knee-tendonitis-patellar-tendonitis': 'Knee Tendonitis (Patellar Tendonitis)', // no breadcrumb on page
  'arthritis': 'Knee Arthritis',                              // bare "Arthritis" is ambiguous in a card
  'fibromyagia': 'Fibromyalgia',                              // misspelt at source
  'plantar-fascitis': 'Plantar Fasciitis',                    // misspelt at source
  'cervical-facet-joint-syndrome': 'Cervical Facet Joint Syndrome',
  'low-back-pain-back-injury': 'Low Back Pain & Back Injury',
  'lumbar-radiculopathy-sciatica': 'Lumbar Radiculopathy (Sciatica)',
  'rotator-cuff-tendinopathy-tendonitis-tendinosis': 'Rotator Cuff Tendinopathy',
  'neck-pain-injury': 'Neck Pain & Injury',
  'trigger-point': 'Trigger Points',
};

// ---------------------------------------------------------------- extraction

const ENT = {
  '&#8217;': '’', '&#8216;': '‘', '&#8220;': '“', '&#8221;': '”',
  '&#8211;': '–', '&#8212;': '—', '&#038;': '&', '&amp;': '&', '&nbsp;': ' ',
  '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#039;': "'", '&#8230;': '…', '&#8482;': '™',
  '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”', '&ndash;': '–', '&mdash;': '—',
};
const decode = s => s
  .replace(/&#\d+;|&[a-zA-Z]+;/g, m => ENT[m] ?? (/^&#(\d+);$/.test(m) ? String.fromCharCode(+m.slice(2, -1)) : m))
  .replace(/ /g, ' ');
const clean = s => decode(s.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

/** Strip the chrome Elementor wraps every page in, leaving the article body. */
const scrub = html => html
  .replace(/<(script|style|noscript|svg|iframe|form|select)\b[\s\S]*?<\/\1>/gi, '')
  .replace(/<!--[\s\S]*?-->/g, '');

/**
 * The body of one accordion item, sliced on its matching </div> rather than "to
 * the end of the chunk". Several answers contain a nested tab panel; reading to
 * the end swept that markup into the answer text.
 */
function itemText(chunk) {
  const m = chunk.match(/ue-item-text"[^>]*>/);
  if (!m) return '';
  const from = m.index + m[0].length;
  let depth = 1;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = from;
  let t;
  while ((t = re.exec(chunk))) {
    depth += t[0] === '</div>' ? -1 : 1;
    if (depth === 0) return chunk.slice(from, t.index);
  }
  return chunk.slice(from);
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
const isNoise = t => t.length < 3 || NOISE.some(r => r.test(t));

function extract(html, urlPath) {
  const h = scrub(html);
  const rec = { path: urlPath };

  rec.metaTitle = clean((h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
  rec.metaDesc = decode(((h.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '')).trim();
  rec.h1 = clean((h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');

  // Content window: the page title up to whichever shared block comes first
  // after it. These markers also appear *before* the article (hidden nav,
  // JSON-LD), so every boundary is searched from `start` onward, never from 0.
  let start = h.search(/<h1\b/i);
  if (start < 0) {
    // One page ships its title as an <h2> with no <h1> anywhere. Match against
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
    // On some pages the FAQ accordion sits inside the article rather than after
    // it. Stopping at its heading keeps the answers out of the body copy, where
    // they would otherwise render a second time as loose paragraphs.
    after(/<h[2-5][^>]*>[^<]*FAQ/i),
    h.length,
  );
  const body = h.slice(start, end);

  // FAQ accordion: one .uc_ac_box per item, question in .ue_heading_title,
  // answer in .ue-item-text. The site's mobile nav reuses the same widget, so
  // the search starts below the title and the "Menu" item is discarded.
  rec.faqs = [];
  // Every accordion below the page title, not just one introduced by the word
  // "FAQ". Five pages (degenerative-disc-disease, arthritis, knee-bursitis,
  // hip-arthritis, neck-pain-injury) label theirs with nothing at all, so the
  // old `indexOf('uc_material_accordion', after(/FAQ/i))` gate skipped 25 real
  // questions. The mobile nav uses the same widget, which is why the search
  // still starts below the title and "Menu" is discarded.
  for (const chunk of h.slice(start).split(/class="[^"]*uc_ac_box/).slice(1)) {
    const q = clean((chunk.match(/ue_heading_title"[^>]*>([\s\S]*?)<\/div>/) || [])[1] || '');
    if (!q || /^(menu|home|conditions?|treatments?|about us|blog|contact us)$/i.test(q)) continue;
    const lines = splitLines(itemText(chunk));
    const a = lines.filter(l => !l.bullet).map(l => l.text).join(' ').trim();
    const bullets = lines.filter(l => l.bullet).map(l => l.text);
    // A tab panel nested in the answer leaves unbalanced markup behind; those
    // are layout, not questions.
    if (/[<>]/.test(a + bullets.join(''))) continue;
    if (a || bullets.length) rec.faqs.push({ q, a, bullets });
  }

  // The breadcrumb's last crumb is the only place the page states the condition
  // name on its own — the <h1> is a full SEO title ("Effective X Treatment &
  // Doctors in Bangalore"), unusable as a link or card label. Drop the crumb
  // list from the body once its name has been taken.
  rec.name = '';
  const deCrumbed = body.replace(/<ul[^>]*elementor-icon-list-items[^>]*>[\s\S]*?<\/ul>/gi, (m) => {
    if (!/>\s*Home\s*</.test(m)) return m;
    const crumbs = [...m.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(x => clean(x[1])).filter(Boolean);
    if (crumbs.length) rec.name = crumbs[crumbs.length - 1];
    return '';
  });

  // Several pages open with prose before their first subheading, so an unheaded
  // lead section collects it instead of dropping it on the floor.
  const sections = [{ heading: '', paragraphs: [], bullets: [], figures: [], body: [] }];
  let cur = sections[0];
  for (const b of blocks(deCrumbed, { images: true }).filter(x => x.t === 'img' || !isNoise(x.text))) {
    if (b.t === 'h') {
      if (b.lvl === 1) continue;
      // `level` is the source heading level — see the note in lib/wp-extract.mjs.
      cur = { heading: b.text, level: b.lvl, paragraphs: [], bullets: [], figures: [], body: [] };
      sections.push(cur);
    } else if (b.t === 'img') {
      const fig = figureFrom(b.tag, CHROME_IMAGES, cur.heading, rec.h1);
      if (fig && !cur.figures.some(f => f.src === fig.src)) cur.figures.push(fig);
    } else {
      (b.t === 'li' ? cur.bullets : cur.paragraphs).push(b.text);
      // The same copy in the order it was published, so a list stays under the
      // line that introduces it — see the note in lib/wp-extract.mjs.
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

  const settle = (t) => reviveLinks(untail(t));
  for (const sec of sections) {
    sec.paragraphs = sec.paragraphs.map(settle).filter(Boolean);
    sec.bullets = sec.bullets.map(settle).filter(Boolean);
    const promoted = new Set(sec.bullets);
    sec.body = sec.body
      .map((x) => {
        const text = settle(x.text);
        // The clinic's own emphasis and internal links — see inlineHtml().
        const html = x.raw ? reviveLinks(inlineHtml(x.raw)) : '';
        return {
          t: promoted.has(x.text) ? 'li' : x.t,
          text,
          ...(html && html !== text && clean(html) === text ? { html } : {}),
        };
      })
      .filter(x => x.text);
  }
  rec.sections = sections.filter(s => s.paragraphs.length || s.bullets.length || s.figures.length);
  for (const f of rec.faqs) {
    f.q = reviveLinks(f.q);
    f.a = settle(f.a);
    f.bullets = f.bullets.map(settle).filter(Boolean);
  }
  rec.faqs = rec.faqs.filter(f => f.a || f.bullets.length);
  rec.videos = videoIds(html);
  rec.hero = heroImage(h, CHROME_IMAGES, start);
  rec.reviews = reviews(scrub(html));
  return rec;
}

// ------------------------------------------------------------------- fetch

async function load(urlPath) {
  const file = path.join(CACHE, urlPath.replace(/^\/|\/$/g, '').replace(/\//g, '__') + '.html');
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return fs.readFileSync(file, 'utf8');
  const res = await fetch(ORIGIN + urlPath, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${res.status} for ${urlPath}`);
  const html = await res.text();
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(file, html);
  return html;
}

// ---------------------------------------------------------------- generate

const q = s => JSON.stringify(s);
const titleCase = s => s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/**
 * Titles for every video id these pages carry, resolved once against YouTube's
 * oEmbed endpoint and committed. Fetching 86 of them on every run would make the
 * migration depend on a third party being up, and the titles do not change.
 */
const VIDEO_TITLES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'video-titles.json'), 'utf8'),
);

/**
 * Site furniture, by frequency: an upload that appears on 30+ of the 45 pages is
 * the logo, a WhatsApp badge or the clinic gallery, never a figure. Computed from
 * the pages themselves so a redesign can't strand a hard-coded list.
 */
const CHROME_IMAGES = chromeImages(
  (fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []).map(f => fs.readFileSync(path.join(CACHE, f), 'utf8')),
  30 / 45,
);

const paths = Object.entries(SOURCE).flatMap(([hub, subs]) => subs.map(s => `/${hub}/${s}/`));
const recs = [];
for (const p of paths) recs.push(extract(await load(p), p));

const available = new Set(
  fs.readdirSync(path.join(ROOT, 'public/images'))
    .filter(f => f.startsWith('cond-') && f.endsWith('.webp'))
    .map(f => f.slice(5, -5)),
);

// Headings that are only image captions in the source layout.
//
// These label a diagram rather than open a section, so when the extractor only
// read text they came through as a heading with a one-line caption under it and
// nothing else — noise worth dropping.
//
// A section carrying a figure is now exempt (see the filter below): the caption
// IS the figure's label, and dropping the section threw the diagram away with
// it. That cost 19 images, among them "Normal Knee" and "Stages of
// Osteoarthritis Knee" — the two diagrams the knee osteoarthritis page is built
// around.
const CAPTION_ONLY = /^(intra op fluoroscopy|contrast dye|normal |anatomy of |stages of )/i;

const unmapped = [];
const out = recs.map(r => {
  const [liveParent, slug] = r.path.replace(/^\/|\/$/g, '').split('/');
  const imgKey = IMG_ALIAS[slug] || slug;
  if (!available.has(imgKey)) unmapped.push(slug);
  const img = r.hero ?? (available.has(imgKey) ? `/images/cond-${imgKey}.webp` : undefined);
  const file = img && path.join(ROOT, 'public', img.replace(/^\//, ''));
  const size = file && fs.existsSync(file) ? imageSizeSync(file) : {};
  const imgSize = size.width && size.height ? { imgWidth: size.width, imgHeight: size.height } : {};

  return {
    slug,
    parent: PARENT[liveParent] || liveParent,
    legacyPath: r.path,
    name: NAME_OVERRIDE[slug] || r.name || titleCase(slug),
    title: r.h1,
    metaTitle: r.metaTitle,
    metaDesc: r.metaDesc,
    img,
    // The hero's real pixel size, so the page can render it at its own scale.
    // Without these it went in a fixed 420x300 box under object-cover, and these
    // are 334x426 portraits: 44% of the drawing cropped away and the rest blown
    // up by a quarter, on 41 of the 45 pages.
    ...imgSize,
    sections: r.sections.filter(s => !(
      s.heading && CAPTION_ONLY.test(s.heading) && !s.bullets.length &&
      !s.figures.length &&
      s.paragraphs.every(p => p.length < 90)
    )),
    faqs: r.faqs.map(f => ({ q: f.q, a: f.a, bullets: f.bullets.length ? f.bullets : undefined })),
    // An id with no resolved title is dropped: a card captioned with a filename
    // is worse than one video fewer.
    videos: r.videos.filter(id => VIDEO_TITLES[id]).map(id => ({ id, title: VIDEO_TITLES[id] })),
    reviews: r.reviews,
  };
}).sort((a, b) => (a.parent + a.slug).localeCompare(b.parent + b.slug));

const body = out.map(c => {
  const secs = c.sections.map(s => {
    const parts = [];
    if (s.heading) parts.push(`heading: ${q(s.heading)}`);
    if (s.level && s.level > 2) parts.push(`level: ${s.level}`);
    if (s.paragraphs.length) parts.push(`paragraphs: [${s.paragraphs.map(q).join(', ')}]`);
    if (s.bullets.length) parts.push(`bullets: [${s.bullets.map(q).join(', ')}]`);
    if (s.figures.length) parts.push(`figures: [${s.figures.map(f => `{ src: ${q(f.src)}, alt: ${q(f.alt)}${f.width ? `, width: ${f.width}, height: ${f.height}` : ''} }`).join(', ')}]`);
    if (s.body?.length) parts.push(`body: [${s.body.map(x => `{ t: ${q(x.t)}, text: ${q(x.text)}${x.html ? `, html: ${q(x.html)}` : ''} }`).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  const faqs = c.faqs.map(f => {
    const parts = [`q: ${q(f.q)}`, `a: ${q(f.a)}`];
    if (f.bullets) parts.push(`bullets: [${f.bullets.map(q).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  return `  {
    slug: ${q(c.slug)},
    parent: ${q(c.parent)},
    legacyPath: ${q(c.legacyPath)},
    name: ${q(c.name)},
    title: ${q(c.title)},
    metaTitle: ${q(c.metaTitle)},
    metaDesc: ${q(c.metaDesc)},${c.img ? `\n    img: ${q(c.img)},` : ''}${c.imgWidth && c.imgHeight ? `\n    imgWidth: ${c.imgWidth},\n    imgHeight: ${c.imgHeight},` : ''}
    sections: [
${secs}
    ],
    faqs: [
${faqs}
    ],${c.videos.length ? `\n    videos: [\n${c.videos.map(v => `      { id: ${q(v.id)}, title: ${q(v.title)} },`).join('\n')}\n    ],` : ''}${c.reviews.length ? `\n    reviews: [\n${c.reviews.map(r => `      { name: ${q(r.name)}, quote: ${q(r.quote)} },`).join('\n')}\n    ],` : ''}
  },`;
}).join('\n');

const file = `// GENERATED by scripts/migrate-inner-conditions.mjs — edit that, not this.
//
// Sub-condition pages migrated from the WordPress site: one per URL under a
// condition hub (e.g. /knee-pain/knee-osteoarthritis). The copy is the clinic's
// own, carried over as written; only the markup was rebuilt.
//
// \`parent\` is the *rebuilt* hub slug, which differs from the live one for two
// hubs (back-and-spine-conditions -> back-and-spine-pain, chronic-pain-conditions
// -> chronic-pain). \`legacyPath\` keeps the original URL; next.config.mjs
// redirects those two prefixes.
//
// Once Sanity is connected the pages are edited there ("Sub-condition page"),
// and this copy is only the fallback and the source of the first import. Re-running
// the migration would not change what the site shows.

import { withCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; \`{}\` when Sanity is not connected.
import cmsInner from "@/data/cms/sub-conditions.json";

export type InnerSection = {
  /** Absent on the lead section — copy that ran before the first subheading. */
  heading?: string;
  /** The source heading level. Present only on a sub-heading (3 and above), so
   *  it renders smaller than the section it sits inside. */
  level?: number;
  paragraphs?: string[];
  bullets?: string[];
  /**
   * Figures published under this heading — anatomy, stages, technique diagrams.
   * They belong to the section, not the page: the source puts each one directly
   * beneath the heading it illustrates, so "Normal Knee" and "Osteoarthritis
   * Knee" are only distinguishable in place.
   */
  figures?: { src: string; alt: string; width?: number; height?: number }[];
  /**
   * The same copy in the order it was published, so a list stays under the line
   * that introduces it. \`paragraphs\` and \`bullets\` are the same text split by
   * kind and are kept for the older consumers; render from this.
   */
  body?: { t: "p" | "li"; text: string; html?: string }[];
};

export type InnerFaq = {
  q: string;
  a: string;
  /** Source answers often fake a list with "<br />•" inside one paragraph. */
  bullets?: string[];
};

export type InnerCondition = {
  slug: string;
  /** Rebuilt hub slug this page nests under. */
  parent: string;
  /** Original WordPress URL, for the redirect map. */
  legacyPath: string;
  /** Short display name for cards, links and breadcrumbs. */
  name: string;
  /** Full SEO heading from the source page. */
  title: string;
  metaTitle: string;
  metaDesc: string;
  img?: string;
  /** The hero file's real pixel size, so it renders at its own scale rather
   *  than being cropped and upscaled into a fixed frame. */
  imgWidth?: number;
  imgHeight?: number;
  sections: InnerSection[];
  faqs: InnerFaq[];
  /**
   * The page's own video reel. Shaped as VideoTestimonial so ConditionVideos
   * renders it unchanged. Section hides when absent.
   *
   * These are per body area rather than per condition at source — all three neck
   * pages carry the same six clips — so several pages legitimately share a set.
   */
  videos?: { id: string; title: string }[];
  /**
   * Google reviews from patients treated for THIS condition — wrist reviews on
   * the wrist pages, not the three site-wide quotes every page used to show.
   */
  reviews?: { name: string; quote: string }[];
};

export const localInnerConditions: InnerCondition[] = [
${body}
];

/**
 * The pages as the site shows them: each one's Sanity version ("Sub-condition
 * page") laid over the copy above (lib/cms.ts). Keyed "parent/slug".
 */
export const innerConditions: InnerCondition[] = localInnerConditions.map((c) =>
  withCms(c, (cmsInner as Record<string, unknown>)[\`\${c.parent}/\${c.slug}\`]),
);

/** All sub-conditions belonging to a hub, in source order. */
export function innerByParent(parent: string): InnerCondition[] {
  return innerConditions.filter((c) => c.parent === parent);
}

export function innerBySlug(parent: string, slug: string): InnerCondition | undefined {
  return innerConditions.find((c) => c.parent === parent && c.slug === slug);
}

/**
 * Resolve one of a hub's condition cards to its sub-page, so the card can link
 * through instead of jumping to the booking form. Returns undefined when the hub
 * lists a condition that has no page of its own yet.
 *
 * Name first, image second. The image used to win, which was wrong: an asset is
 * deliberately shared between pages, so it is not a key. cond-knee-osteoarthritis.webp
 * sits on both "arthritis" (the general overview) and "knee-osteoarthritis", and
 * since the former comes first the hub's "Knee Osteoarthritis" card pointed at the
 * wrong page. A card's label and a page's name are both editorial and meant to
 * correspond; the image stays as a fallback for cards whose wording has drifted.
 */
export function innerForItem(
  parent: string,
  item: { name: string; img?: string },
): InnerCondition | undefined {
  const pool = innerByParent(parent);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const byName = pool.find((c) => norm(c.name) === norm(item.name));
  if (byName) return byName;
  return item.img ? pool.find((c) => c.img === item.img) : undefined;
}
`;

fs.writeFileSync(path.join(ROOT, 'data/innerConditions.ts'), file);

console.log('page'.padEnd(52), 'sec', 'para', 'bull', 'faq');
let thin = 0;
for (const c of out) {
  const paras = c.sections.reduce((a, s) => a + s.paragraphs.length, 0);
  const bull = c.sections.reduce((a, s) => a + s.bullets.length, 0);
  const isThin = !paras && !bull;
  if (isThin) thin++;
  console.log(
    `/${c.parent}/${c.slug}`.padEnd(52),
    String(c.sections.length).padStart(3), String(paras).padStart(4),
    String(bull).padStart(4), String(c.faqs.length).padStart(3),
    isThin ? '  <-- THIN' : '',
  );
}
console.log(`\nwrote data/innerConditions.ts — ${out.length} pages, ${(file.length / 1024).toFixed(0)}KB`);
console.log(`${thin} thin, ${out.filter(c => !c.faqs.length).length} without FAQs, images unmapped: ${unmapped.length || 'none'}`);
