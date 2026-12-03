/**
 * Regenerates data/treatments.ts from the live WordPress site.
 *
 *   node scripts/migrate-treatments.mjs
 *
 * Covers the whole treatments tree: 5 hubs, 7 standalone therapies, and the
 * procedure pages beneath each hub. Shares its extraction with the condition
 * migration via scripts/lib/wp-extract.mjs.
 *
 * Three procedure pages are published under two parents each on the live site
 * with byte-identical copy. Only the canonical parent is built; DUPLICATES
 * records the other so next.config.mjs can redirect it.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractPage, loadPage, report, leadDescription,
  chromeImages, cardImages, heroImage, videoIds, imageSizeSync, pageReviews,
} from './lib/wp-extract.mjs';
import { auditedMeta } from './lib/audited-meta.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.migration-cache', 'treatments');

/** Hub slug -> its procedure pages, as published on the live site. */
const HUBS = {
  'non-surgical-injections-and-blocks': [
    'caudal-injections', 'celiac-plexus-block', 'cervical-injections', 'epidural-injections',
    'facet-injections', 'ganglion-impar-block', 'intercostal-nerve-block',
    'intra-articular-injections', 'lumbar-injections', 'medical-branch-block',
    'occipital-nerve-block', 'sacroiliac-joint-injections', 'stellate-ganglion-block',
    'superior-hypogastric-plexus-block', 'sympathetic-nerve-block', 'thoracic-injections',
    'transforaminal-injections', 'trigger-point-injections', 'ultrasound-guided-joint-injection',
    'viscosupplementation',
    // Linked from the hub's own grid as "Treatment Injections" and never built:
    // 1,232 words on botulinum toxin, the twenty-first procedure under this hub.
    // The body says "Botulinum Toxin" throughout and only the title and menu
    // label read "Treatment", which looks like a site-wide find-replace of
    // "Botox" on the old site. Published here under the name the client uses.
    'application-of-treatment-in-the-management-of-musculoskeletal-pain',
  ],
  'regenerative-medicine-treatment': ['platelet-rich-plasma-therapy', 'prolotherapy', 'stem-cell-therapy'],
  'radiofrequency-ablation': [
    'cervical-facet-radiofrequency-ablation', 'cooled-radiofrequency-ablation',
    'thoracic-facet-radiofrequency-neurotomy',
  ],
  'endoscopic-spine-procedure': [
    'endoscopic-discectomy', 'endoscopic-facet-rhizotomy',
    'endoscopic-lumbar-foraminotomy', 'endoscopic-lumbar-laminotomy',
  ],
  'discography': ['intrathecal-pump-implant'],
};

/** Therapies that live at the root with no hub above them. */
const STANDALONE = [
  'physiotherapy', 'chiropractic-treatment', 'pain-psychology',
  'nutrition', 'ozone', 'kyphoplasty', 'spinal-cord-stimulation',
];

/**
 * Live URLs whose content duplicates a canonical page exactly. Not built —
 * redirected. Prolotherapy and stem-cell therapy are regenerative treatments
 * rather than endoscopic procedures, and the thoracic neurotomy is a
 * radiofrequency one, so the canonical parent is the clinically correct one.
 */
const DUPLICATES = {
  '/endoscopic-spine-procedure/prolotherapy': '/regenerative-medicine-treatment/prolotherapy',
  '/endoscopic-spine-procedure/stem-cell-therapy': '/regenerative-medicine-treatment/stem-cell-therapy',
  '/non-surgical-injections-and-blocks/thoracic-facet-radiofrequency-neurotomy':
    '/radiofrequency-ablation/thoracic-facet-radiofrequency-neurotomy',
};

/**
 * Pages whose live URL is not where our tree puts them.
 *
 * "Treatment Injections" is linked from the injections hub's own grid and its
 * breadcrumb reads Home / Treatments / Non-Surgical Injections & Blocks, but it
 * is published at the site root. Fetching it at the nested path silently
 * returned the homepage — 1,232 words of botulinum toxin replaced by the hero
 * carousel and the fellowship band, which is what "0 thin" looks like when the
 * page you got is not the page you asked for.
 *
 * Built under the hub, where it belongs and where the grid already links it,
 * with the root URL redirected onto it in next.config.mjs.
 */
const SOURCE_PATH = {
  'application-of-treatment-in-the-management-of-musculoskeletal-pain':
    '/application-of-treatment-in-the-management-of-musculoskeletal-pain/',
};

/** Slug -> existing /public/images asset. Only some pages have artwork. */
const IMG = {
  'non-surgical-injections-and-blocks': '/images/treat-nerve-blocks.png',
  'radiofrequency-ablation': '/images/treat-radiofrequency.webp',
  'regenerative-medicine-treatment': '/images/treat-prp.png',
  'platelet-rich-plasma-therapy': '/images/treat-prp.png',
  'prolotherapy': '/images/treat-prolotherapy-new.webp',
  'stem-cell-therapy': '/images/treat-adipose.png',
  'viscosupplementation': '/images/treat-viscosupplementation.png',
  'physiotherapy': '/images/treat-physiotherapy.png',
  'nutrition': '/images/treat-lifestyle.png',
};

/**
 * Display names. The source breadcrumb supplies most; these override where it
 * is missing, badly spaced, or medically wrong. Slugs stay as published so the
 * live URLs keep resolving.
 */
const NAME_OVERRIDE = {
  'non-surgical-injections-and-blocks': 'Non-Surgical Injections & Blocks', // breadcrumb reads "Non- Surgical"
  'endoscopic-spine-procedure': 'Endoscopic Spine Procedures',
  'medical-branch-block': 'Medial Branch Block',   // "medical" is a typo at source
  'chiropractic-treatment': 'Chiropractic Treatment',
  'nutrition': 'Nutrition',
  'ozone': 'Ozone Therapy',
  'discography': 'Discography',

  // The client is retiring the procedure-named labels in favour of what the
  // procedure delivers. Slugs, legacyPath and the metaTitle/metaDesc pairs stay
  // as published: the URLs carry legacy redirects, and dropping "PRP" and "stem
  // cell" as search keywords is a separate decision. The body copy still
  // explains each therapy in the old terms — only the headings are renamed.
  'platelet-rich-plasma-therapy': 'Targeted / Image Guided Orthobiologics',
  'stem-cell-therapy': 'Non-Surgical Image Guided Orthopaedics',
};

/**
 * Pages whose displayed <h1> is the rename too, not the source slogan.
 *
 * `title` is normally the source heading, which on most pages is a marketing
 * line worth keeping. On these two it merely repeated the old procedure name,
 * so leaving it would print the retired label as a strapline directly beneath
 * the new one.
 */
const TITLE_FOLLOWS_NAME = new Set(['platelet-rich-plasma-therapy', 'stem-cell-therapy']);

/** One-line summaries for hub/index cards, where the source has no usable copy. */
const BLURB = {
  'non-surgical-injections-and-blocks': 'Image-guided injections and nerve blocks that interrupt pain signals at the source.',
  'regenerative-medicine-treatment': 'PRP, prolotherapy and cell therapy that support the body’s own repair.',
  'radiofrequency-ablation': 'Heat from radio waves switches off the sensory nerves carrying your pain.',
  'endoscopic-spine-procedure': 'Keyhole spine surgery through a small incision, with a fast recovery.',
  'discography': 'A diagnostic test that pinpoints which disc is generating your back pain.',
  'physiotherapy': 'Targeted exercise and manual therapy to restore strength and movement.',
  'chiropractic-treatment': 'Hands-on adjustment of the spine and joints to relieve mechanical pain.',
  'pain-psychology': 'Support for the mental load of living with pain, alongside physical treatment.',
  'nutrition': 'Anti-inflammatory eating and weight management to take load off painful joints.',
  'ozone': 'Medical ozone injected into joints and discs to reduce inflammation.',
  'kyphoplasty': 'A minimally invasive repair for painful spinal compression fractures.',
  'spinal-cord-stimulation': 'An implanted device that blocks pain signals before they reach the brain.',
};

/**
 * Site furniture, by frequency across the 44 cached pages. The logo, the NABH
 * mark and the award badges are on every one; a diagram of a disc is on one.
 */
const CHROME = chromeImages(
  (fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []).map(f => fs.readFileSync(path.join(CACHE, f), 'utf8')),
);

/**
 * Every procedure's card artwork, read out of the grids that link to it.
 *
 * Twenty-eight procedure pages carry no artwork of their own — no hero, no
 * diagrams — but each is linked from its hub under a 236x172 thumbnail drawn for
 * it. Read from the <a> that wraps both the link and the image, so the pairing
 * comes from the markup rather than from the order things happen to appear in:
 * a positional read is what put a knee-ligament photo on the osteoarthritis card
 * during the condition pass.
 */
const CARDS = new Map();
/** Every image used as card artwork anywhere, so none renders as a diagram. */
const CARD_SRCS = new Set();
{
  const grids = [...Object.keys(HUBS), 'treatment'];
  for (const slug of grids) {
    const file = path.join(CACHE, `${slug}.html`);
    if (!fs.existsSync(file)) continue;
    for (const [k, v] of cardImages(fs.readFileSync(file, 'utf8'), CHROME, CARD_SRCS)) {
      if (!CARDS.has(k)) CARDS.set(k, v);
    }
  }
}

const VIDEO_TITLES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'video-titles.json'), 'utf8'),
);

const q = s => JSON.stringify(s);
const titleCase = s => s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

// ------------------------------------------------------------------- build

// Declaration order is the published order: each hub followed by its own
// procedures, then the standalone therapies. Everything downstream — nav, the
// index page, sibling lists — inherits it, so the most commonly asked-for
// treatments lead rather than whatever sorts first alphabetically.
const jobs = [
  ...Object.entries(HUBS).flatMap(([parent, subs]) => [
    { slug: parent, kind: 'hub' },
    ...subs.map(slug => ({ slug, parent, kind: 'inner' })),
  ]),
  ...STANDALONE.map(slug => ({ slug, kind: 'standalone' })),
];

const out = [];
for (const job of jobs) {
  const urlPath = job.parent ? `/${job.parent}/${job.slug}/` : `/${job.slug}/`;
  const raw = await loadPage(CACHE, SOURCE_PATH[job.slug] || urlPath);
  const r = extractPage(raw, SOURCE_PATH[job.slug] || urlPath, { figures: true, chrome: CHROME });
  const audited = auditedMeta(urlPath);
  const card = CARDS.get(job.slug);

  // Hero: the page's own artwork first, then the thumbnail its hub's grid draws
  // it with, then the curated substitute. Twenty-eight procedure pages have no
  // artwork of their own, so without the card they render an empty 420px gutter
  // where the image belongs.
  const own = heroImage(raw, CHROME, raw.search(/<h1\b/i));
  const img = own || card?.src || IMG[job.slug];

  // A figure the page already shows somewhere else is dropped rather than
  // rendered twice. Two cases, both only on this side of the migration: the
  // hero sits *inside* the article on a treatment page (on a condition page it
  // sits above the <h1>, outside the window), and a hub's body is largely the
  // grid of thumbnails we render as real cards further down. Left in, the
  // injections hub printed its hero and then all twenty-one cards again as
  // full-width diagrams.
  // The hero renders at its own size rather than inside a fixed box, so it
  // needs the file's real dimensions for the same reason the figures do: these
  // are 236x172 card thumbnails on most procedure pages, and a 420x300 frame
  // would upscale them by two and soften every one.
  const heroFile = img && path.join(ROOT, 'public', img.replace(/^\//, ''));
  const heroSize = heroFile && fs.existsSync(heroFile) ? imageSizeSync(heroFile) : {};

  const shown = new Set([own, ...CARD_SRCS].filter(Boolean));
  for (const sec of r.sections) {
    if (sec.figures) sec.figures = sec.figures.filter(f => !shown.has(f.src));
  }
  r.sections = r.sections.filter(x => x.paragraphs.length || x.bullets.length || x.figures?.length);
  out.push({
    ...job,
    legacyPath: urlPath,
    name: NAME_OVERRIDE[job.slug] || r.name || titleCase(job.slug),
    title: TITLE_FOLLOWS_NAME.has(job.slug)
      ? (NAME_OVERRIDE[job.slug] || r.h1)
      : r.h1,
    // The client's audited snippet wins over whatever the page's own <title>
    // and description say, and over anything extracted from the body.
    metaTitle: audited?.metaTitle || r.metaTitle,
    // Twelve procedure pages ship without one on the live site.
    metaDesc: audited?.metaDesc || r.metaDesc
      || leadDescription(r.sections.flatMap(x => x.paragraphs)),
    // Hand-written for the hubs and standalone therapies, whose cards carry the
    // weight on the index. The procedure pages take their own opening sentence
    // rather than 31 written summaries, so a card cannot drift from its page.
    blurb: BLURB[job.slug] || (job.kind === 'inner'
      ? leadDescription(r.sections.flatMap(x => x.paragraphs), 110)
      : undefined),
    img,
    imgWidth: heroSize.width,
    imgHeight: heroSize.height,
    // Kept even when it is also the hero, because the grids render it at
    // 236x172 where the hero renders it at its own size.
    cardImg: card?.src,
    sections: r.sections,
    faqs: r.faqs.map(f => ({ q: f.q, a: f.a, bullets: f.bullets.length ? f.bullets : undefined })),
    // An id with no resolved title is dropped rather than shipped with a
    // filename for a caption.
    videos: videoIds(raw).filter(id => VIDEO_TITLES[id]).map(id => ({ id, title: VIDEO_TITLES[id] })),
    // The patients this page's own slider shows. Thirty-five of the treatment
    // pages carry one, and across the whole site there are eighteen distinct
    // sets — so which set a page shows is a choice the clinic made about that
    // page, not one strip repeated. A page with none falls back to the shared
    // strip in the component.
    reviews: pageReviews(raw),
  });
}

const body = out.map(c => {
  const secs = c.sections.map(s => {
    const parts = [];
    if (s.heading) parts.push(`heading: ${q(s.heading)}`);
    if (s.level && s.level > 2) parts.push(`level: ${s.level}`);
    if (s.paragraphs.length) parts.push(`paragraphs: [${s.paragraphs.map(q).join(', ')}]`);
    if (s.bullets.length) parts.push(`bullets: [${s.bullets.map(q).join(', ')}]`);
    if (s.figures?.length) {
      parts.push(`figures: [${s.figures.map(f => `{ src: ${q(f.src)}, alt: ${q(f.alt)}`
        + (f.width && f.height ? `, width: ${f.width}, height: ${f.height}` : '') + ' }').join(', ')}]`);
    }
    if (s.body?.length) parts.push(`body: [${s.body.map(x => `{ t: ${q(x.t)}, text: ${q(x.text)}${x.html ? `, html: ${q(x.html)}` : ''} }`).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  const revs = c.reviews.length
    ? `\n    reviews: [\n${c.reviews.map(r => `      { name: ${q(r.name)}, quote: ${q(r.quote)} },`).join('\n')}\n    ],`
    : '';
  const vids = c.videos.length
    ? `\n    videos: [\n${c.videos.map(v => `      { id: ${q(v.id)}, title: ${q(v.title)} },`).join('\n')}\n    ],`
    : '';
  const faqs = c.faqs.map(f => {
    const parts = [`q: ${q(f.q)}`, `a: ${q(f.a)}`];
    if (f.bullets) parts.push(`bullets: [${f.bullets.map(q).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  return `  {
    slug: ${q(c.slug)},
    kind: ${q(c.kind)},${c.parent ? `\n    parent: ${q(c.parent)},` : ''}
    legacyPath: ${q(c.legacyPath)},
    name: ${q(c.name)},
    title: ${q(c.title)},
    metaTitle: ${q(c.metaTitle)},
    metaDesc: ${q(c.metaDesc)},${c.blurb ? `\n    blurb: ${q(c.blurb)},` : ''}${c.img ? `\n    img: ${q(c.img)},` : ''}${c.imgWidth && c.imgHeight ? `\n    imgWidth: ${c.imgWidth},\n    imgHeight: ${c.imgHeight},` : ''}${c.cardImg && c.cardImg !== c.img ? `\n    cardImg: ${q(c.cardImg)},` : ''}
    sections: [
${secs}
    ],
    faqs: [
${faqs}
    ],${vids}${revs}
  },`;
}).join('\n');

const dupes = Object.entries(DUPLICATES)
  .map(([from, to]) => `  { from: ${q(from)}, to: ${q(to)} },`).join('\n');

const file = `// GENERATED by scripts/migrate-treatments.mjs — edit that, not this.
//
// The treatments tree migrated from WordPress: 5 hubs, 7 standalone therapies
// and the procedure pages beneath each hub. Copy is the clinic's own, carried
// over as written; only the markup was rebuilt. URLs match the live site.
//
// Hub \`title\` values are marketing slogans on the source pages ("Pulsing Away
// Pain, Powering Lives"), so \`name\` is what nav, cards and breadcrumbs use.
//
// Once Sanity is connected the pages are edited there ("Treatment page"), and
// this copy is only the fallback and the source of the first import.

import { withCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; \`{}\` when Sanity is not connected.
import cmsTreatments from "@/data/cms/treatments.json";

export type TreatmentSection = {
  /** Absent on the lead section — copy that ran before the first subheading. */
  heading?: string;
  /** The source heading level. Present only on a sub-heading (3 and above), so
   *  it renders smaller than the section it sits inside. */
  level?: number;
  paragraphs?: string[];
  bullets?: string[];
  /**
   * Diagrams published under this heading, with their real pixel size so the
   * page can render each at its own aspect instead of cropping it into a box.
   */
  figures?: { src: string; alt: string; width?: number; height?: number }[];
  /**
   * The same copy in the order it was published, so a list stays under the line
   * that introduces it. \`paragraphs\` and \`bullets\` are the same text split by
   * kind and are kept for the older consumers; render from this.
   */
  body?: { t: "p" | "li"; text: string; html?: string }[];
};

export type TreatmentFaq = {
  q: string;
  a: string;
  /** Source answers often fake a list with "<br />•" inside one paragraph. */
  bullets?: string[];
};

export type TreatmentPage = {
  slug: string;
  /** hub = a category with procedures under it; inner = one of those
   *  procedures; standalone = a therapy that sits at the root on its own. */
  kind: "hub" | "inner" | "standalone";
  /** Hub slug, on \`inner\` pages only. */
  parent?: string;
  legacyPath: string;
  /** Short display name for nav, cards and breadcrumbs. */
  name: string;
  /** Heading from the source page — often a slogan rather than a label. */
  title: string;
  metaTitle: string;
  metaDesc: string;
  /** Written summary for hub/index cards, where the source offers none. */
  blurb?: string;
  /** Hero artwork: the page's own where it has some, otherwise the thumbnail
   *  its hub's grid draws it with. */
  img?: string;
  /** The hero file's real pixel size, so it renders at its own scale rather
   *  than being upscaled into a fixed frame. */
  imgWidth?: number;
  imgHeight?: number;
  /** The 236x172 thumbnail from the hub grid, when it differs from \`img\`. */
  cardImg?: string;
  sections: TreatmentSection[];
  faqs: TreatmentFaq[];
  /** The page's own clips, from Elementor's settings JSON. */
  videos?: { id: string; title: string }[];
  /** Google reviews from patients treated with this procedure, as the source
   *  page's own slider shows them. */
  reviews?: { name: string; quote: string }[];
};

export const localTreatments: TreatmentPage[] = [
${body}
];

/**
 * The pages as the site shows them: each one's Sanity version ("Treatment
 * page") laid over the copy above (lib/cms.ts). Keyed by slug, or "hub/slug"
 * for a procedure.
 */
export const treatments: TreatmentPage[] = localTreatments.map((t) =>
  withCms(t, (cmsTreatments as Record<string, unknown>)[t.parent ? \`\${t.parent}/\${t.slug}\` : t.slug]),
);

/**
 * Live URLs that duplicate a canonical page exactly — the same procedure
 * published under two hubs. Redirected rather than built; consumed by
 * next.config.mjs.
 */
export const treatmentDuplicates: { from: string; to: string }[] = [
${dupes}
];

export const treatmentHubs = treatments.filter((t) => t.kind === "hub");
export const standaloneTreatments = treatments.filter((t) => t.kind === "standalone");

/** Everything reachable from the treatments index, hubs before standalone. */
export const treatmentIndex = [...treatmentHubs, ...standaloneTreatments];

/** The procedure pages under a hub, in source order. */
export function treatmentsByParent(parent: string): TreatmentPage[] {
  return treatments.filter((t) => t.parent === parent);
}

/** A hub or standalone therapy by its root-level slug. */
export function treatmentBySlug(slug: string): TreatmentPage | undefined {
  return treatments.find((t) => t.slug === slug && t.kind !== "inner");
}

/** A procedure page by hub + slug. */
export function treatmentBySub(parent: string, slug: string): TreatmentPage | undefined {
  return treatments.find((t) => t.parent === parent && t.slug === slug);
}
`;

fs.writeFileSync(path.join(ROOT, 'data/treatments.ts'), file);

report(out.map(c => ({ ...c, label: c.parent ? `/${c.parent}/${c.slug}` : `/${c.slug}` })));
console.log(`\nwrote data/treatments.ts — ${out.length} pages (${out.filter(c => c.kind === 'hub').length} hubs, ` +
  `${out.filter(c => c.kind === 'standalone').length} standalone, ${out.filter(c => c.kind === 'inner').length} procedures), ` +
  `${(file.length / 1024).toFixed(0)}KB`);
console.log(`${Object.keys(DUPLICATES).length} duplicate URLs redirected, not built`);
