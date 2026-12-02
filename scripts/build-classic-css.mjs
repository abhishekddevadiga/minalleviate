/**
 * Regenerate components/landing-classic/classic.css from the live WordPress
 * theme's landing stylesheets.
 *
 * The replicated campaign pages (components/landing-classic) are a visual port
 * of the Astra "landing" template. Rather than re-deriving several hundred
 * vw-scaled magic numbers by hand — the fastest way to make a pixel-perfect
 * port stop being pixel-perfect — this pulls the original rules, keeps only the
 * ones whose selectors reference a class those pages actually use, and prefixes
 * every selector with `.lp-classic` so nothing leaks into the rest of the site.
 *
 * Two sheets the live page links are deliberately skipped:
 *   - `css/home.css` — the <link> is relative, so it resolves to
 *     /lp-<slug>/css/home.css, which 301s to the homepage HTML. It has never
 *     applied, and adopting it would change the design rather than copy it.
 *   - swiper/slick — the carousels are React here, so their layout CSS would
 *     fight the components instead of helping them.
 *
 * Run when the source design changes; the output is committed, so a normal
 * build never needs this script (or network access).
 */
import fs from 'fs';

const ORIGIN = 'https://alleviatepainclinic.com';
const CSS_BASE = `${ORIGIN}/wp-content/cache/min/1/wp-content/themes/astra/assets/landing/css`;
const SOURCES = ['custom-style.css', 'new.css'];
const OUT = 'components/landing-classic/classic.css';

// Classes rendered by components/landing-classic. Anything outside this set is
// another page's styling and is dropped.
const USED = new Set([
  'header-menu', 'header-menu-inner', 'logo', 'nav-links', 'common_btn', 'second_common_btn',
  'call-icon', 'call-number', 'container', 'banner_section', 'banner_content_inner',
  'monnile_banner', 'banner_btn', 'scroll_down_banner', 'scroll_arow', 'para_content',
  'common_heading', 'sub_heading', 'form_section', 'form_inner', 'form_left', 'form_right',
  'form_row', 'form_col', 'select_col', 'form_section_btn', 'key_feature', 'key_feature_inner',
  'key_feature_col', 'circle', 'patient_testmonial', 'Patient_slider', 'video_main',
  'video_img_main', 'video_bg', 'video_icon', 'video_cnt', 'vdo_btn', 'patient_slider_next',
  'patient_slider_prev', 'alleviate_different_section', 'different_section_inr_main',
  'different_data_part', 'different_data_part_left', 'different_title', 'lutus_img_part',
  'how_it_work_section', 'how_it_work_inner', 'how_it_work_slider', 'how_it_work_col',
  'how_it_work_col_inner', 'how_it_work_icon', 'how_it_work_number', 'condition_treat_section',
  'condition_treat_inner', 'condition_we_treat_sec', 'card-slider', 'card', 'card-inner',
  'card-front', 'card-back', 'card-title', 'specialties_section', 'tab-specialties',
  'specialties-menu', 'specialties-a', 'specialties_icon', 'specialties_icon_orange',
  'specialties_content', 'specialties_slider_div', 'specialties', 'specialties_detail',
  'specialties_slider_img', 'mobile_tab_specialties', 'tab-active', 'our_expert_section',
  'our_expert_inner', 'our_expert_slider', 'our_expert_col', 'our_expert_btn', 'doctor_image',
  'doctor_content', 'award_section_main', 'award_slider', 'award_img', 'arward_cantent',
  'award_slider_next', 'award_slider_prev', 'faq_accordion_section', 'faq_accordion_inner',
  'faq_accordion-item', 'faq_accordion-header', 'faq_accordion-content', 'faq_accordion_btn',
  'top_line', 'bottom_line', 'hidden-faq', 'contact_us_section', 'contact_us_inner',
  'contact_us_inner_row', 'contact_us_row', 'contact_us_form', 'contact_us_right',
  'contact_us_img', 'contact_us_btn', 'direction_email_phone', 'dep_col', 'email_col',
  'phone_col', 'icon', 'footer_section', 'footer_container', 'footer_left_col',
  'footer_right_col', 'logo_col', 'footer_col', 'branch_col', 'branch_list', 'footer_bottom',
  'active', 'flex', 'focus-trigger',
  // Overlays: the sticky tab's booking modal and the testimonial video lightbox.
  'book_an_appointment_popup', 'book_an_appointment_popup-modal',
  'book_an_appointment_popup-content', 'book_an_appointment_close',
  'book_an_appointment_heading', 'book_an_appointment_form', 'appointment_btn',
  'popup', 'popup__content', 'close', 'video_popup',
  'fs-18', 'fs-20', 'fs-24', 'fs-28', 'fs-30', 'fs-32', 'fs-56', 'fs-72',
]);

/** Flatten a stylesheet into [{ media, selector, body }], one entry per rule. */
function splitRules(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    i += /^\s*/.exec(css.slice(i))[0].length;
    if (i >= css.length) break;

    if (css.startsWith('@media', i)) {
      const open = css.indexOf('{', i);
      const cond = css.slice(i, open).trim();
      let depth = 0, k = open;
      for (; k < css.length; k++) {
        if (css[k] === '{') depth++;
        else if (css[k] === '}' && --depth === 0) break;
      }
      for (const r of splitRules(css.slice(open + 1, k))) {
        out.push({ ...r, media: r.media ? `${cond} and ${r.media.replace('@media', '')}` : cond });
      }
      i = k + 1;
    } else if (css[i] === '@') {
      // @font-face, @supports, @charset … — not part of the port.
      const open = css.indexOf('{', i);
      if (open === -1) {
        const semi = css.indexOf(';', i);
        i = semi === -1 ? css.length : semi + 1;
        continue;
      }
      let depth = 0, k = open;
      for (; k < css.length; k++) {
        if (css[k] === '{') depth++;
        else if (css[k] === '}' && --depth === 0) break;
      }
      i = k + 1;
    } else {
      const open = css.indexOf('{', i);
      if (open === -1) break;
      const close = css.indexOf('}', open);
      if (close === -1) break;
      out.push({ media: '', selector: css.slice(i, open).trim(), body: css.slice(open + 1, close).trim() });
      i = close + 1;
    }
  }
  return out;
}

// Plugin/slider namespaces we re-implement in React.
const FOREIGN = /^(slick|swiper|wpcf7|uacf7|eacf7|spu|bit-|mystickymenu|elementor)/;

function wanted(selector) {
  const classes = [...selector.matchAll(/\.([A-Za-z0-9_-]+)/g)].map((m) => m[1]);
  if (!classes.length) return false; // element-only rules — classic.css writes its own base
  if (classes.some((c) => FOREIGN.test(c))) return false;
  return classes.some((c) => USED.has(c));
}

/**
 * The source sheets are served from WordPress's minifier cache, so their asset
 * URLs are long relative climbs back to the theme directory
 * (`url(../../../../../../../../../themes/astra/…/blue-down-arrow.svg)`).
 * Those resolve to nothing here — and webpack treats an unresolvable url() in
 * CSS as a hard build error — so they are rewritten to the copies in
 * public/images/lp/.
 */
const rewriteUrls = (body) =>
  body.replace(
    /url\(\s*['"]?[^)'"]*\/landing\/images\/([^)'"/]+)['"]?\s*\)/g,
    (_m, file) => `url(/images/lp/${file})`
  );

/**
 * app/globals.css carries one `!important` declaration —
 * `h2 { font-weight: 500 !important }` — and it outranks every ported rule no
 * matter how specific, because `!important` beats specificity. On these pages
 * that is wrong: the theme sets 400 on section headings and 500/600 elsewhere,
 * and at 500 the mobile headings gain enough width to wrap onto a second line.
 *
 * Marking every ported `font-weight` important lifts them all above that one
 * global. Their cascade relative to *each other* is unchanged, because among
 * `!important` declarations the winner is still decided by specificity and
 * order — and now all of them are important.
 */
const forceFontWeight = (body) => body.replace(/font-weight:\s*([^;!]+)(?!\s*!important)/g, 'font-weight:$1!important');

const scope = (selector) =>
  selector
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => `.lp-classic ${s}`)
    .join(', ');

const HEADER = fs.readFileSync(OUT, 'utf8').split('/* ---------- ')[0].trimEnd();

const chunks = [];
let total = 0;
for (const name of SOURCES) {
  const res = await fetch(`${CSS_BASE}/${name}`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const kept = splitRules(await res.text())
    .filter((r) => r.body.trim() && wanted(r.selector))
    .map((r) => ({ ...r, selector: scope(r.selector), body: forceFontWeight(rewriteUrls(r.body.trim().replace(/;$/, ''))) }));

  total += kept.length;
  const lines = [`\n/* ---------- ${name} (${kept.length} rules) ---------- */`];
  let media = null;
  for (const r of kept) {
    if (r.media !== media) {
      if (media) lines.push('}');
      if (r.media) lines.push(`${r.media} {`);
      media = r.media;
    }
    lines.push(`${r.media ? '  ' : ''}${r.selector} { ${r.body}; }`);
  }
  if (media) lines.push('}');
  chunks.push(lines.join('\n'));
  console.log(`${name}: ${kept.length} rules kept`);
}

fs.writeFileSync(OUT, `${HEADER}\n${chunks.join('\n')}\n`);
console.log(`\nwrote ${OUT} — ${total} rules`);
