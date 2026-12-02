/**
 * Regenerates data/blog-posts.json from the live WordPress site.
 *
 *   node scripts/migrate-posts.mjs
 *
 * 311 posts across /blog/, /vlog/, /article/, /general/ and /uncategorized/.
 * Output is JSON rather than a TS literal purely for size — a 2MB TypeScript
 * object literal slows tsc down for no benefit, and nothing here is authored by
 * hand.
 *
 * Post pages use the Astra theme's article template rather than the Elementor
 * page layout, so this does its own extraction instead of sharing
 * lib/wp-extract.mjs. Body HTML is preserved (links, emphasis, lists) because
 * the posts interlink heavily and that is worth keeping.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { mediaUrl, parseAccordion, reviveLinks, chromeImages, figureFrom, isArtwork, uploadPath, videoIds } from './lib/wp-extract.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.migration-cache', 'posts');
const ORIGIN = 'https://alleviatepainclinic.com';

const ENT = {
  '&#8217;': '’', '&#8216;': '‘', '&#8220;': '“', '&#8221;': '”', '&#8211;': '–',
  '&#8212;': '—', '&#038;': '&', '&nbsp;': ' ', '&#039;': "'", '&#8230;': '…',
  '&rsquo;': '’', '&lsquo;': '‘', '&ldquo;': '“', '&rdquo;': '”', '&ndash;': '–', '&mdash;': '—',
};
// The named map above only covers the common cases; the numeric fallbacks
// matter because titles carry things like &#124; (a pipe), which would
// otherwise reach the page as literal text.
const decode = s => s.replace(/&#x[0-9a-fA-F]+;|&#\d+;|&[a-zA-Z]+;/g, (m) => {
  if (ENT[m]) return ENT[m];
  if (m.startsWith('&#x')) return String.fromCodePoint(parseInt(m.slice(3, -1), 16));
  if (m.startsWith('&#')) return String.fromCodePoint(+m.slice(2, -1));
  return { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" }[m] ?? m;
});
// Block-level tags become a space; inline ones vanish. Stripping every tag to
// nothing glued the last word of one paragraph to the first of the next
// ("…the treatment you need.A disc bulge is usually…"), which then reached the
// excerpt, the word count and the qualifications match as a single run-on word.
const BLOCK = /<\/?(?:p|div|br|li|ul|ol|h[1-6]|tr|td|th|blockquote|thead|tbody)\b[^>]*>/gi;
const text = s => decode(s.replace(BLOCK, ' ').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();

/**
 * Topical category, derived from the title and slug. The site's own tags are
 * unusable — three quarters of tagged posts carry an accidental "monsoon"
 * bulk-tag, several are misspelt ("bnody-pain"), and 91 posts have no tag.
 * First match wins, so the order here is the priority order.
 */
const CATEGORY_RULES = [
  ['knee-pain', /\bknee|meniscus|meniscal|acl\b|patell|chondromalacia|quadriceps/i],
  ['back-pain', /\bback\b|lumbar|spine|spinal|sciatic|disc\b|disc[s ]|slipped disc|spondyl|coccy|tailbone|tail bone|sacroiliac|piriformis|scoliosis|kyphos|laminectomy/i],
  ['neck-pain', /\bneck\b|cervic|whiplash|torticollis/i],
  ['shoulder-pain', /shoulder|rotator|frozen joint|labral|clavicle/i],
  ['headaches', /headache|migraine|trigeminal|occipital/i],
  ['hip-pain', /\bhip\b|avascular necrosis|gluteus|trochanter/i],
  ['elbow-pain', /elbow|epicondyl/i],
  ['hand-and-wrist-pain', /wrist|carpal|quervain|\bhand\b|\bthumb\b|tfcc|finger/i],
  ['foot-and-ankle-pain', /\bfoot\b|\bfeet\b|ankle|plantar|heel|achilles|bunion|toe\b/i],
  ['nutrition', /diet|nutrition|weight loss|protein|vitamin|food|meal|calorie|navratri|diwali|fasting|eating/i],
  ['chronic-pain', /fibromyalgia|chronic|neuropath|neuralgia|arthritis|osteoporosis|cancer pain|palliative|trigger point/i],
];
const categorise = (title, slug) => {
  const hay = `${title} ${slug.replace(/-/g, ' ')}`;
  for (const [cat, re] of CATEGORY_RULES) if (re.test(hay)) return cat;
  return 'general';
};

/** Non-kept tags that are block-level, and so leave a gap when they go. */
const DROP_BLOCK = new Set(['div', 'section', 'article', 'header', 'footer', 'aside', 'figure',
  'figcaption', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'pre', 'dl', 'dt', 'dd', 'nav', 'main', 'address']);

/**
 * Tags worth keeping in body copy; everything else is Elementor chrome.
 *
 * `p` belongs here even though it is not inline: WordPress carries every
 * paragraph break in the body as a `<p>`, and dropping the tag ran consecutive
 * paragraphs together with no separator at all. globals.css already styles
 * `.blog-body p`, so the article template has always been ready for them.
 */
const KEEP = new Set(['p', 'a', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'br', 'sup', 'sub', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td']);

/**
 * Reduce a fragment to a safe subset of HTML. Internal links are rewritten to
 * site-relative paths so they resolve on the new domain; everything external
 * gets rel="noopener".
 */
/**
 * Site furniture across the blog, by frequency.
 *
 * Astra puts the author avatar, the category badges and the related-post
 * thumbnails inside the article markup, and they repeat on every post. A
 * diagram of a knee is on one. Computed from the corpus so nothing is
 * hard-coded; the threshold is low because 346 posts is a big sample and
 * genuine article artwork is rarely reused even twice.
 */
const CHROME = chromeImages(
  (fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : []).map(f => fs.readFileSync(path.join(CACHE, f), 'utf8')),
  0.15,
);

const VIDEO_TITLES = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'data', 'video-titles.json'), 'utf8'),
);

/**
 * The pictures and the clip inside one slice of a post body.
 *
 * Read from the raw chunk, before sanitize() runs: that function keeps a
 * whitelist of tags and <img> is not on it, and it deletes <iframe> outright,
 * so by the time a section's HTML exists both are already gone. It is why every
 * post in the rebuild renders its hero and nothing else, against 1,007 pictures
 * and 67 clips on the live articles.
 *
 * `skip` carries the hero and anything already emitted, so a picture is never
 * shown twice on one page.
 */
function sectionMedia(chunk, heading, title, skip) {
  const figures = [];
  for (const tag of chunk.match(/<img\b[^>]*>/gi) || []) {
    const raw = (tag.match(/(?:data-src|src)="([^"]*wp-content\/uploads\/[^"]+)"/) || [])[1];
    if (!raw) continue;
    const src = uploadPath(raw);
    if (skip.has(src) || !isArtwork(src)) continue;
    const fig = figureFrom(tag, CHROME, heading, title);
    if (!fig || figures.some(f => f.src === fig.src)) continue;
    figures.push(fig);
    skip.add(fig.src);
  }
  // Only a real embed counts. Matching any YouTube URL in the slice turned the
  // 68 posts that merely *link* to a video in their prose into pages with a
  // player dropped into the middle of a sentence — and swept up the "Reviews"
  // carousel that sits below every vlog post, whose data-video attributes are
  // site furniture rather than this article's video.
  const id = (chunk.match(/<iframe\b[^>]*src="[^"]*?(?:youtube(?:-nocookie)?\.com\/embed\/)([A-Za-z0-9_-]{11})/i) || [])[1];
  return { figures, youtube: id || undefined };
}

/**
 * Post slugs the rebuild publishes under a different address.
 *
 * The old site interlinks its articles by slug, and a handful of those slugs
 * were shortened during the migration. The link then points at an article that
 * exists under another name — nothing looks broken in the markup, and the reader
 * gets a 404.
 *
 * Mapped explicitly rather than matched by similarity: these are links inside
 * the clinic's medical copy, and sending a reader to an article about a
 * different condition because the titles are alike is worse than the 404.
 * Anything not listed here is reported at the end of the run (see DEAD LINKS),
 * so a new one cannot slip in unnoticed.
 */
const POST_SLUG_ALIASES = {
  // Renamed in 034adbd; no redirect covers it, so the link 404s without this.
  'anti-inflammatory-diet-foods-to-relieve-chronic-pain': 'anti-inflammatory-diet-for-pain-relief',
};

/**
 * Turn a source href into something that resolves, or null to drop the link.
 *
 * The old markup is full of hrefs that are not URLs: `javascript:void(0)` on
 * decorative anchors, values still wrapped in escaped quotes (`\&quot;https://…`),
 * protocol-relative `//pubmed…`, and the same missing-slash defect the og:image
 * tags have (`alleviatepainclinic.comelbow-pain/…`). The previous rule prefixed
 * a slash to anything that was not absolute, which turned every one of those
 * into a confident link to a page that cannot exist — `/javascript:void(0)`,
 * `/\&quot;https://…`. Dropping them is right; the tag balancer below then
 * clears the orphaned `</a>`.
 */
function normHref(raw) {
  let href = decode(String(raw)).trim().replace(/[\\"']+$/g, '').replace(/^[\\"'\s]+/g, '');
  if (!href || href.startsWith('#')) return null;
  if (/^(javascript|data|vbscript):/i.test(href)) return null;
  if (/^(mailto:|tel:)/i.test(href)) return { href, external: false };
  // Cloudflare's email-obfuscation shim, not a page on the site.
  if (/^\/?cdn-cgi\//i.test(href)) return null;
  // A bare phone number is a tel: link that lost its scheme in the source; left
  // alone it became a link to a page named after the number.
  if (/^\+?[\d\s()-]{8,18}$/.test(href)) {
    const digits = href.replace(/\D/g, '');
    return { href: `tel:${digits.length === 10 ? '+91' : '+'}${digits}`, external: false };
  }
  // Host glued to the path with no separating slash.
  href = href.replace(/^((?:https?:\/\/)?(?:www\.)?alleviatepainclinic\.com)(?=[a-z0-9])/i, '$1/');
  if (href.startsWith('//')) href = 'https:' + href;
  // Scheme optional: the slash repair above can leave `www.alleviatepainclinic.com/…`
  // with no scheme, which would otherwise be treated as an external host and
  // published as a link back to the old WordPress site.
  href = href.replace(/^(?:https?:\/\/)?(?:www\.)?alleviatepainclinic\.com(?=\/|$)/i, '') || '/';
  if (/^https?:\/\//i.test(href)) return { href, external: true };
  // A bare hostname is an external link that lost its scheme, not a local path.
  if (!href.startsWith('/')) {
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(href)) return { href: 'https://' + href, external: true };
    href = '/' + href;
  }
  // Every internal URL on this site ends in a slash. Without one Next issues a
  // 308 to the slashed form, so a post full of unslashed interlinks costs the
  // reader a redirect hop per link. The query and fragment keep their place
  // after it.
  const cut = href.search(/[?#]/);
  let path = cut < 0 ? href : href.slice(0, cut);
  const tail = cut < 0 ? '' : href.slice(cut);

  // A post linked under a slug the rebuild renamed.
  path = path.replace(/^\/(?:blog|vlog|article)\/([a-z0-9-]+)\/?$/i, (m, slug) =>
    POST_SLUG_ALIASES[slug] ? `/blog/${POST_SLUG_ALIASES[slug]}` : m);

  return { href: path.replace(/\/+$/, '') + '/' + tail, external: false };
}

/**
 * Close what was opened and drop what was never opened.
 *
 * Sections are cut at heading boundaries, so an anchor or list that spans one
 * is split in half — and a dropped link leaves its `</a>` behind. Either way
 * the fragment goes through `dangerouslySetInnerHTML`, the browser repairs it
 * differently than React expects, and the page fails to hydrate and re-renders
 * itself wholesale. Guaranteeing balance here makes that impossible.
 */
function balanceTags(html) {
  const stack = [];
  let out = '';
  let last = 0;
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
  let m;
  while ((m = re.exec(html))) {
    out += html.slice(last, m.index);
    last = re.lastIndex;
    const tag = m[2].toLowerCase();
    if (tag === 'br') { out += m[0]; continue; }
    if (!m[1]) { stack.push(tag); out += m[0]; continue; }
    const at = stack.lastIndexOf(tag);
    if (at < 0) continue; // never opened — drop it
    for (let i = stack.length - 1; i > at; i--) out += `</${stack[i]}>`;
    out += `</${tag}>`;
    stack.length = at;
  }
  out += html.slice(last);
  for (let i = stack.length - 1; i >= 0; i--) out += `</${stack[i]}>`;
  return out;
}

function sanitize(frag) {
  // Belt and braces for the cut-mid-tag case handled at the slice boundary: a
  // tag with no closing ">" slips through the rewriter below untouched and
  // corrupts the parse wherever it lands. wp-extract's splitLines guards the
  // same way for plain text.
  let out = frag.replace(/<[^>]*$/, '');
  out = out.replace(/<(script|style|iframe|form|svg|noscript)[\s\S]*?<\/\1>/gi, '');
  out = out.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g, (m, tagRaw, attrs) => {
    const tag = tagRaw.toLowerCase();
    // A dropped tag leaves a seam. For an inline one (span, font) that is
    // right — the text either side is a single run of words. For a block one
    // it is not: one post separates its paragraphs with bare <div>s rather
    // than <p>, and deleting those glued the sentences either side together
    // ("…experienced pain specialists.Another advanced form…"). Block tags
    // therefore collapse to a space; the whitespace pass below folds any
    // doubles it creates.
    if (!KEEP.has(tag)) return DROP_BLOCK.has(tag) ? ' ' : '';
    if (m.startsWith('</')) return `</${tag}>`;
    if (tag === 'br') return '<br />';
    if (tag === 'a') {
      const raw = (attrs.match(/href\s*=\s*"([^"]*)"/i) || attrs.match(/href\s*=\s*'([^']*)'/i) || [])[1] || '';
      const link = normHref(raw);
      if (!link) return '';
      const esc = link.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return `<a href="${esc}"${link.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>`;
    }
    return `<${tag}>`;
  });
  out = balanceTags(out);
  out = out.replace(/<a[^>]*>\s*<\/a>/g, '').replace(/\s+/g, ' ');
  // Spacer images and Elementor widgets sit in paragraphs of their own. Once
  // the tag inside is dropped the <p> survives as an empty one, which prints
  // as a blank gap under .blog-body's paragraph margin. Repeat until stable so
  // that a <p> holding nothing but another emptied <p> goes too.
  for (let prev = null; prev !== out; ) { prev = out; out = out.replace(/<p>(?:\s|<br \/>)*<\/p>/g, ''); }
  return out.trim();
}

/** True once the fragment has real words rather than stray markup. */
const meaty = html => text(html).length > 25;

/**
 * Remove the balanced <div> that contains `marker`. A non-greedy regex stops at
 * the first </div>, which is wrong whenever the block nests — so this counts
 * depth instead.
 */
function cutDiv(html, marker) {
  const at = html.indexOf(marker);
  if (at < 0) return html;
  const open = html.lastIndexOf('<div', at);
  if (open < 0) return html;
  let depth = 0;
  const re = /<div\b|<\/div>/gi;
  re.lastIndex = open;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return html.slice(0, open) + html.slice(m.index + m[0].length);
  }
  return html.slice(0, open);
}

function extract(html, urlPath) {
  const slug = urlPath.replace(/^\/|\/$/g, '').split('/').pop();
  const clean = html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');

  const title = text((clean.match(/<h1[^>]*class="entry-title"[^>]*>([\s\S]*?)<\/h1>/i)
    || clean.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  if (!title) throw new Error('no title: ' + urlPath);

  const iso = (html.match(/"datePublished"\s*:\s*"([^"]+)"/) || [])[1] || '';
  const d = iso ? new Date(iso) : null;
  const date = d && !isNaN(d)
    ? `${d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
    : '';

  const heroImg = mediaUrl((html.match(/property="og:image" content="([^"]*)"/) || [])[1] || '');
  const excerpt = decode((html.match(/name="description" content="([^"]*)"/) || [])[1] || '').trim();

  // Body runs from the title to the comment form / related-posts furniture.
  const start = clean.search(/<h1/i);
  const after = re => { const i = clean.slice(start).search(re); return i < 0 ? Infinity : start + i; };
  // Two of those markers name a class *inside* a tag, so cutting at the match
  // index sliced through `<div id="respond" class="comment-respond">` and left
  // the opening half behind. Nothing downstream removes it — sanitize() only
  // matches tags that have their closing ">" — so it reached the page, where
  // the browser read the rest of the article as one long attribute value. The
  // DOM that produced no longer matched what React expected, so hydration
  // failed and the whole tree was thrown away and re-rendered on the client.
  // Backing up to the tag's own "<" keeps every cut on a tag boundary.
  const cutAt = re => {
    const i = after(re);
    if (i === Infinity) return Infinity;
    const open = clean.lastIndexOf('<', i);
    return open > start ? open : i;
  };
  const end = Math.min(cutAt(/comment-respond/), cutAt(/<footer\b/), cutAt(/Recent\s*Post/i), clean.length);
  let body = clean.slice(start, end);

  // The reviewing clinician is printed as a heading just under the title, with
  // their qualifications in the paragraph after it.
  const doctor = [...body.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)]
    .map(m => text(m[1])).find(t => /^(Dr\.?|Ms\.?)\s+\S/.test(t) && t.length < 46) || '';
  let quals = '';
  if (doctor) {
    const at = body.indexOf(doctor);
    const tail = text(body.slice(at + doctor.length, at + doctor.length + 400));
    const m = tail.match(/^((?:MBBS|MD|MS|BPT|MPT|DNB|FIPP|Fellow|Dip)[^.]{0,150}\.)/i);
    if (m) quals = m[1].trim();
  }

  // Strip the WordPress byline block ("Leave a Comment / Blog / By Dhruvi" plus
  // the post-author list) and the prev/next post navigation — neither is copy.
  body = cutDiv(body, 'class="entry-meta"');
  body = cutDiv(body, 'class="post-navigation"');
  // Prev/next sits in a <nav class="navigation post-navigation">, not a <div>,
  // so cutDiv above never saw it; and each label hides behind an arrow <span>
  // ("<a …><span>&larr;</span> Previous Post</a>"), which the old text-level
  // pattern could not reach past. Between them the links rode into the last
  // section's copy on nearly every post. Drop the whole nav block.
  body = body.replace(/<nav\b[^>]*post-navigation[\s\S]*?<\/nav>/gi, '');
  // Fallback for the posts that ship the links without that wrapper: any anchor
  // whose text is the prev/next label, however much markup is nested inside it.
  body = body.replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?(?:Previous|Next)\s+Post(?:(?!<\/a>)[\s\S])*?<\/a>/gi, '');
  // The reviewing-clinician link list sits outside entry-meta on some posts.
  body = body.replace(/<ul\b[^>]*>[\s\S]*?<\/ul>/gi, m => /\/post-author\//.test(m) ? '' : m);

  // Split the body on its headings; anything before the first one is the intro.
  const parts = [...body.matchAll(/<(h[2-4])\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  const sections = [];
  let intro = '';
  // Seeded with the hero so the picture at the top of the page is not repeated
  // as the first figure in the body, which is where most posts put it.
  const seen = new Set([heroImg].filter(Boolean));
  let introFigures = [];
  let introVideo;
  if (!parts.length) {
    intro = reviveLinks(sanitize(body.replace(/<h1[\s\S]*?<\/h1>/i, '')));
  } else {
    const firstAt = parts[0].index;
    const introChunk = body.slice(body.indexOf('</h1>') + 5, firstAt);
    intro = reviveLinks(sanitize(introChunk));
    const lead = sectionMedia(introChunk, '', title, seen);
    introFigures = lead.figures;
    introVideo = lead.youtube;
    parts.forEach((m, i) => {
      const heading = text(m[2]);
      const chunk = body.slice(m.index + m[0].length, i + 1 < parts.length ? parts[i + 1].index : body.length);
      let htmlPart = sanitize(chunk);

      // Read the media before any of the decisions below, because two of them
      // keep the copy while discarding the heading — and the picture sitting in
      // that copy is exactly as much a part of the article as the words are.
      // Reading it inside the push at the bottom lost every image under a
      // dropped or folded heading, which on this content is most of them: the
      // blog's commonest shape is an image-only <h3> acting as a spacer.
      // The heading's own markup counts as part of the slice: this content's
      // commonest image placement is an <img> wrapped in an otherwise empty
      // <h3>, used as a spacer. That markup belongs to the heading match, not
      // to the chunk after it, so reading only the chunk lost those pictures —
      // including the spinal-nerve diagram on the acute/chronic neck post.
      const media = sectionMedia(m[0] + chunk, heading, title, seen);
      const attach = (target) => {
        if (!target) {
          introFigures = introFigures.concat(media.figures);
          if (!introVideo) introVideo = media.youtube;
          return;
        }
        if (media.figures.length) target.figures = (target.figures || []).concat(media.figures);
        if (media.youtube && !target.youtube) target.youtube = media.youtube;
      };

      // Some headings are dropped — the doctor byline, which is stored as
      // `author` instead, and headings that hold nothing but an image, which
      // this content uses as a spacer between a real heading and its copy.
      // The copy *underneath* them is ordinary article text and has to survive:
      // dropping the chunk along with the heading silently deleted whole
      // passages, including a 200-word block on the acute/chronic neck post
      // that sat under an image-only <h3>. It is folded into whatever came
      // before instead, which keeps it in document order.
      if (heading === doctor || !heading) {
        if (heading === doctor && quals) htmlPart = htmlPart.split(quals).join(' ');
        if (!text(htmlPart).trim()) { attach(sections[sections.length - 1]); return; }
        attach(sections[sections.length - 1]);
        if (sections.length) sections[sections.length - 1].html = `${sections[sections.length - 1].html} ${htmlPart}`.trim();
        else intro = `${intro} ${htmlPart}`.trim();
        return;
      }

      // A heading whose own body is thin is still a heading. Dropping it used
      // to take the heading text with it, and the commonest shape in this
      // content is a parent heading immediately followed by its subheadings —
      // an exercise name over "How to Perform" / "Muscles Targeted" / "Who
      // Should Avoid". Those parents have a zero-length body by construction,
      // so 235 real headings were being deleted across the blog, leaving posts
      // like the knee-strengthening guide as ten unlabelled repetitions of the
      // same four subheadings with no way to tell which exercise was which.
      //
      // So a thin heading is kept whenever anything follows it, and dropped
      // only when it trails the article with nothing underneath — which is the
      // stray-markup case the check was really for.
      if (!meaty(htmlPart) && i + 1 >= parts.length) { attach(sections[sections.length - 1]); return; }
      sections.push({
        id: heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || `section-${i}`,
        heading,
        html: reviveLinks(htmlPart),
        ...(media.figures.length ? { figures: media.figures } : {}),
        ...(media.youtube ? { youtube: media.youtube } : {}),
      });
    });
  }

  // FAQs. Posts carry the same Elementor accordion widget the Elementor *pages*
  // use, so the shared parser handles both. Previously `faqs` was hard-coded
  // empty, which had two visible consequences: BlogPost renders its
  // "Frequently asked questions" block unconditionally, so all 313 posts showed
  // that heading with nothing under it; and on the 116 posts that do have an
  // accordion the questions still reached the page, flattened into body copy
  // under a section literally headed "FAQs" — giving a duplicate `id="faqs"`
  // and two FAQ entries in the table of contents.
  //
  // The accordion sits inside the article, so once it is parsed the flattened
  // copy of it is dropped to avoid printing every answer twice.
  const faqs = parseAccordion(clean, clean.search(/<h1/i))
    .map(f => ({ ...f, q: reviveLinks(f.q), a: reviveLinks(f.a),
                 bullets: (f.bullets || []).map(reviveLinks) }));
  if (faqs.length) {
    for (let i = sections.length - 1; i >= 0; i--) {
      if (/^(faqs?|frequently asked questions?)\b/i.test(sections[i].heading)) sections.splice(i, 1);
    }
  }

  const postVideos = videoIds(html)
    .filter(id => VIDEO_TITLES[id])
    .map(id => ({ id, title: VIDEO_TITLES[id] }));

  const words = text(body).split(/\s+/).length;
  return {
    slug,
    legacyPath: urlPath,
    title,
    category: '',            // filled in below, once the label map is known
    categorySlug: categorise(title, slug),
    author: { name: doctor || 'Alleviate Pain Clinic', quals: quals || (doctor ? 'Pain Management Specialist' : '') },
    date,
    readMins: Math.max(2, Math.round(words / 200)),
    heroImg,
    // The article's own clips, from the Elementor video widgets the old theme
    // places below the post. Per-post rather than furniture: 54 of the 76 ids
    // across the blog appear on exactly one article, and none on more than
    // five. An id with no resolved title is dropped rather than captioned with
    // a filename.
    ...(postVideos.length ? { videos: postVideos } : {}),
    // Pictures and a clip that sat above the first heading. The template runs
    // them under the intro, which is where the article puts them.
    ...(introFigures.length ? { introFigures } : {}),
    ...(introVideo ? { introVideo } : {}),
    excerpt,
    intro,
    sections,
    faqs,
    related: [],
  };
}

// ------------------------------------------------------------------- run

const urls = fs.readdirSync(CACHE).filter(f => f.endsWith('.html'))
  .map(f => '/' + f.replace(/\.html$/, '').replace(/__/g, '/') + '/');

const posts = [];
const failed = [];
for (const u of urls) {
  const file = path.join(CACHE, u.replace(/^\/|\/$/g, '').replace(/\//g, '__') + '.html');
  try { posts.push(extract(fs.readFileSync(file, 'utf8'), u)); }
  catch (e) { failed.push(u + ' — ' + e.message); }
}

// The same clinician is credited with inconsistent casing across posts.
const canonicalName = n => n.replace(/\b([a-z])(\w*)/g, (_, a, b) => a.toUpperCase() + b);

const LABEL = {
  'knee-pain': 'Knee Pain', 'back-pain': 'Back Pain', 'neck-pain': 'Neck Pain',
  'shoulder-pain': 'Shoulder Pain', 'headaches': 'Headaches', 'hip-pain': 'Hip Pain',
  'elbow-pain': 'Elbow Pain', 'hand-and-wrist-pain': 'Hand & Wrist Pain',
  'foot-and-ankle-pain': 'Foot & Ankle Pain', 'nutrition': 'Nutrition',
  'chronic-pain': 'Chronic Pain', 'general': 'General',
};
for (const p of posts) {
  p.category = LABEL[p.categorySlug];
  p.author.name = canonicalName(p.author.name);
}

// Related posts: three others from the same category, nearest in date.
const byCat = {};
for (const p of posts) (byCat[p.categorySlug] ||= []).push(p);
for (const p of posts) {
  p.related = (byCat[p.categorySlug] || []).filter(o => o.slug !== p.slug).slice(0, 3).map(o => o.slug);
}

posts.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0) || a.slug.localeCompare(b.slug));

fs.writeFileSync(path.join(ROOT, 'data/blog-posts.json'), JSON.stringify(posts, null, 1));

const size = fs.statSync(path.join(ROOT, 'data/blog-posts.json')).size;
console.log(`wrote data/blog-posts.json — ${posts.length} posts, ${(size / 1024 / 1024).toFixed(2)}MB`);
if (failed.length) { console.log('\nFAILED:'); failed.forEach(f => console.log('  ', f)); }

const tally = {};
for (const p of posts) tally[p.categorySlug] = (tally[p.categorySlug] || 0) + 1;
console.log('\ncategories:');
Object.entries(tally).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log('  ', String(v).padStart(4), k));

// DEAD LINKS: every internal post link that points at a slug we do not build.
//
// The old site interlinks by slug, and a slug the rebuild renamed leaves a link
// that looks fine and 404s. Two of these are covered by redirects in
// next.config.mjs; anything else wants an entry in POST_SLUG_ALIASES above.
{
  const built = new Set(posts.map(x => x.slug));
  const REDIRECTED = new Set(['/blog/quadriceps-tendonitis', '/blog/prolotherapy']);
  const dead = new Set();
  for (const m of JSON.stringify(posts).matchAll(/href=\\?"(\/(?:blog|vlog|article)\/[a-z0-9-]+)\/?\\?"/g)) {
    if (!built.has(m[1].split('/').pop()) && !REDIRECTED.has(m[1])) dead.add(m[1]);
  }
  console.log(`\ninternal post links pointing at a slug we do not build: ${dead.size}`);
  for (const d of dead) console.log('   DEAD:', d);
}

const thin = posts.filter(p => !p.sections.length && text(p.intro).length < 200);
const noDate = posts.filter(p => !p.date);
const noHero = posts.filter(p => !p.heroImg);
console.log(`\nthin: ${thin.length} | no date: ${noDate.length} | no hero image: ${noHero.length}`);
if (thin.length) thin.slice(0, 10).forEach(p => console.log('   thin:', p.legacyPath));
