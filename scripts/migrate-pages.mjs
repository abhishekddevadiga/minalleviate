/**
 * NOTE (Sanity): data/staff.ts and data/contentPages.ts were since edited by
 * hand: the generated array is named localStaffProfiles / localContentPages and
 * the Sanity version is laid over it underneath. Re-running this would undo
 * that; carry it over if you ever need to. Editors change these pages in
 * Sanity now, so there should be no need.
 *
 * Regenerates the last three migrated data sets from the live WordPress site:
 *
 *   data/staff.ts         36 staff profile pages
 *   data/clinics.ts       the /our-clinics hub + its 20 condition×area pages
 *   data/contentPages.ts  core marketing, symptom, education and team pages
 *
 *   node scripts/migrate-pages.mjs
 *
 * Shares extraction with the other migrations via lib/wp-extract.mjs.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { extractPage, loadPage, report, mediaUrl, leadDescription } from './lib/wp-extract.mjs';
import { auditedMeta } from './lib/audited-meta.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.migration-cache', 'rest');

const DOCTORS = ['dr-akhila', 'dr-amayashree-p', 'dr-faraz-ahmed-syed', 'dr-junaid-ahmed-jamadar',
  'dr-karthik-anand', 'dr-mahesh-ms', 'dr-megha-vijayan', 'dr-niraj-kumar-pt', 'dr-pramodh',
  'dr-pravallika-reddy', 'dr-priyanka-kumari', 'dr-ramanna-bhoyi', 'dr-roshan-adappa',
  'dr-santoshi-kurada', 'dr-shabi-saiyad', 'dr-shreyashree-b-m', 'dr-shubha-v-hegde', 'dr-sitaara',
  'dr-sukumar-sura', 'dr-swagatesh-bastia', 'dr-tejaswini', 'dr-wiquar-ahmed',
  'ms-harini-suresh', 'ms-shobhitha-n-d', 'ms-shreenidhi', 'ms-sonam-manoj',
  'anjali-vijay', 'druthi-a-b', 'nabanita-chetry', 'p-sai-harsha', 'pooja-shankar',
  'sheeba-sharon', 'sindhu-soma', 'sinky-sharma'];

/**
 * Two physiotherapists are published twice on the live site, once with the
 * "Dr." prefix and once without. The pairs are not copies of each other: the
 * real bio sits on only one of the two URLs, and the other is a stub with the
 * same photo. Both are indexed, so both have to keep resolving.
 *
 * Only the "Dr." form is built — canonical, and consistent with every other
 * clinician — and the bare-name URL 301s onto it from next.config.mjs. Mapped
 * here rather than dropped outright so the surviving page inherits whatever the
 * duplicate was the one to carry.
 */
const DOCTOR_ALIASES = {
  'dr-priyanka-kumari': 'priyanka-kumari',
  'dr-shreyashree-b-m': 'shreyashree-b-m',
};

const CLINIC_CONDITIONS = ['back-pain', 'knee-pain', 'neck-pain', 'shoulder-pain'];
const CLINIC_AREAS = ['whitefield', 'indiranagar', 'jayanagar', 'sadashivanagar', 'dasarahalli'];

const CONTENT = [
  ['about-us', 'About Us'], ['contact-us', 'Contact Us'], ['testimonials', 'Testimonials'],
  ['media', 'Media'], ['video-spotlight', 'Video Spotlight'], ['affiliates', 'Affiliates'],
  ['conditions', 'Conditions We Treat'], ['management-team', 'Management Team'],
  ['courses', 'Courses'], ['fellowship', 'Fellowship'],
  ['anxiety-with-neck-pain', 'Anxiety with Neck Pain'],
  ['application-of-treatment-in-the-management-of-musculoskeletal-pain', 'Treatment in Musculoskeletal Pain Management'],
  ['difficulty-in-moving-the-neck', 'Difficulty Moving the Neck'],
  ['pain-at-the-back-of-the-head', 'Pain at the Back of the Head'],
  ['pain-at-the-side-of-the-neck', 'Pain at the Side of the Neck'],
  ['stiffness-in-the-neck-upper-back', 'Stiffness in the Neck & Upper Back'],
  ['trigger-point-in-the-upper-back', 'Trigger Points in the Upper Back'],
];
// Which nav section each content page belongs under, for the breadcrumb.
const GROUP = {
  'about-us': 'About', 'contact-us': 'About', 'testimonials': 'About', 'media': 'About',
  'video-spotlight': 'About', 'affiliates': 'About', 'management-team': 'About',
  'conditions': 'Conditions', 'courses': 'Education', 'fellowship': 'Education',
};
const AREA_LABEL = { whitefield: 'Whitefield', indiranagar: 'Indiranagar', jayanagar: 'Jayanagar', sadashivanagar: 'Sadashivanagar', dasarahalli: 'Dasarahalli' };
const COND_LABEL = { 'back-pain': 'Back Pain', 'knee-pain': 'Knee Pain', 'neck-pain': 'Neck Pain', 'shoulder-pain': 'Shoulder Pain' };

const q = s => JSON.stringify(s);
const titleCase = s => s.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const ogImage = html => (html.match(/property="og:image" content="([^"]*)"/) || [])[1] || '';

/** Serialise sections + faqs the same way for every generated file. */
function serialise(c) {
  const secs = c.sections.map(s => {
    const parts = [];
    if (s.heading) parts.push(`heading: ${q(s.heading)}`);
    if (s.level && s.level > 2) parts.push(`level: ${s.level}`);
    if (s.paragraphs?.length) parts.push(`paragraphs: [${s.paragraphs.map(q).join(', ')}]`);
    if (s.bullets?.length) parts.push(`bullets: [${s.bullets.map(q).join(', ')}]`);
    if (s.body?.length) parts.push(`body: [${s.body.map(x => `{ t: ${q(x.t)}, text: ${q(x.text)}${x.html ? `, html: ${q(x.html)}` : ''} }`).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  const faqs = (c.faqs || []).map(f => {
    const parts = [`q: ${q(f.q)}`, `a: ${q(f.a)}`];
    if (f.bullets?.length) parts.push(`bullets: [${f.bullets.map(q).join(', ')}]`);
    return `      { ${parts.join(', ')} },`;
  }).join('\n');
  return { secs, faqs };
}

const SHARED_TYPES = `export type PageSection = {
  /** Absent on the lead section — copy that ran before the first subheading. */
  heading?: string;
  /** The source heading level. Present only on a sub-heading (3 and above), so
   *  it renders smaller than the section it sits inside. */
  level?: number;
  paragraphs?: string[];
  bullets?: string[];
  /**
   * The same copy in the order it was published, so a list stays under the line
   * that introduces it. \`paragraphs\` and \`bullets\` are that text split by
   * kind and are kept for the older consumers; render from this.
   */
  body?: { t: "p" | "li"; text: string; html?: string }[];
};

export type PageFaq = { q: string; a: string; bullets?: string[] };
`;

const all = [];
async function grab(urlPath) {
  const html = await loadPage(CACHE, urlPath);
  const rec = extractPage(html, urlPath);
  rec.img = ogImage(html);
  // The client's audited snippet, where the SEO sheet covers this page, beats
  // both the source <title>/description and anything extracted from the body.
  // Applied here rather than in each of the three build loops below, so a page
  // added to the sheet later is picked up wherever it happens to live.
  const audited = auditedMeta(urlPath);
  if (audited) { rec.metaTitle = audited.metaTitle; rec.metaDesc = audited.metaDesc; }
  all.push(rec);
  return rec;
}

// ---------------------------------------------------------------- staff

const staff = [];
for (const slug of DOCTORS) {
  const r = await grab(`/${slug}/`);

  // Take from the duplicate URL only what this one is missing, so the surviving
  // page is the better of the pair rather than whichever we happened to keep.
  if (DOCTOR_ALIASES[slug]) {
    const dup = await grab(`/${DOCTOR_ALIASES[slug]}/`);
    if (!r.sections.length) r.sections = dup.sections;
    if (!r.metaDesc) r.metaDesc = dup.metaDesc;
    if (!r.img) r.img = dup.img;
  }

  staff.push({
    slug,
    name: r.name || r.h1.replace(/\s*[-–|].*$/, '').trim() || titleCase(slug),
    title: r.h1,
    metaTitle: r.metaTitle,
    // The old site left every clinician profile without a description.
    metaDesc: r.metaDesc || leadDescription(r.sections.flatMap(x => x.paragraphs)),
    img: /logo/i.test(r.img) ? '' : mediaUrl(r.img),
    sections: r.sections,
  });
}

fs.writeFileSync(path.join(ROOT, 'data/staff.ts'), `// GENERATED by scripts/migrate-pages.mjs — edit that, not this.
//
// Every staff profile page on the live site. The ten clinicians in
// data/doctors.ts have richer hand-authored profiles (education, experience,
// awards, testimonials, local photography) and take precedence — this covers
// the rest so no profile URL 404s.
//
// Two people are published twice, under both "/dr-x/" and "/x/". Both URLs are
// kept because both are indexed.

${SHARED_TYPES}
export type StaffProfile = {
  slug: string;
  name: string;
  /** Full heading from the source page. */
  title: string;
  metaTitle: string;
  metaDesc: string;
  img: string;
  sections: PageSection[];
};

export const staffProfiles: StaffProfile[] = [
${staff.map(c => {
  const { secs } = serialise(c);
  return `  {
    slug: ${q(c.slug)},
    name: ${q(c.name)},
    title: ${q(c.title)},
    metaTitle: ${q(c.metaTitle)},
    metaDesc: ${q(c.metaDesc)},
    img: ${q(c.img)},
    sections: [
${secs}
    ],
  },`;
}).join('\n')}
];

export function staffBySlug(slug: string): StaffProfile | undefined {
  return staffProfiles.find((s) => s.slug === slug);
}
`);

// ---------------------------------------------------------------- clinics

const clinics = [];
const hub = await grab('/our-clinics/');
for (const cond of CLINIC_CONDITIONS) {
  for (const area of CLINIC_AREAS) {
    const slug = `${cond}-clinic-in-${area}`;
    const r = await grab(`/our-clinics/${slug}/`);
    clinics.push({
      slug, condition: cond, area,
      name: `${COND_LABEL[cond]} Clinic in ${AREA_LABEL[area]}`,
      title: r.h1, metaTitle: r.metaTitle,
      metaDesc: r.metaDesc || leadDescription(r.sections.flatMap(x => x.paragraphs)),
      sections: r.sections, faqs: r.faqs,
    });
  }
}

fs.writeFileSync(path.join(ROOT, 'data/clinics.ts'), `// GENERATED by scripts/migrate-pages.mjs — edit that, not this.
//
// Four conditions × five Bengaluru branches, each its own indexed page
// targeting "<condition> clinic in <area>" searches. They live under the
// branch — /dasarahalli/back-pain-clinic — with the old flat /our-clinics
// paths 301'd in next.config.mjs. Build hrefs with clinicPath(), never by
// hand: the slug below is an identity, not a URL.
//
// data/locations.ts is a different thing and stays: one page per branch, used
// by the home page's clinic picker. These twenty are the condition-specific
// landing pages that sit alongside them.

${SHARED_TYPES}
export type Clinic = {
  /** e.g. "knee-pain-clinic-in-whitefield" — the legacy identity, not the
   *  URL. The page is served at clinicPath(c). */
  slug: string;
  /** Condition hub slug this branch page is about. */
  condition: string;
  /** Branch slug, matching data/locations.ts. */
  area: string;
  name: string;
  title: string;
  metaTitle: string;
  metaDesc: string;
  sections: PageSection[];
  faqs: PageFaq[];
};

export const clinicHub = {
  metaTitle: ${q(hub.metaTitle)},
  metaDesc: ${q(hub.metaDesc)},
  title: ${q(hub.h1)},
  sections: ${JSON.stringify(hub.sections)} as PageSection[],
};

export const clinics: Clinic[] = [
${clinics.map(c => {
  const { secs, faqs } = serialise(c);
  return `  {
    slug: ${q(c.slug)},
    condition: ${q(c.condition)},
    area: ${q(c.area)},
    name: ${q(c.name)},
    title: ${q(c.title)},
    metaTitle: ${q(c.metaTitle)},
    metaDesc: ${q(c.metaDesc)},
    sections: [
${secs}
    ],
    faqs: [
${faqs}
    ],
  },`;
}).join('\n')}
];

export function clinicBySlug(slug: string): Clinic | undefined {
  return clinics.find((c) => c.slug === slug);
}

/** The other branches offering the same condition. */
export function clinicsForCondition(condition: string, exclude?: string): Clinic[] {
  return clinics.filter((c) => c.condition === condition && c.slug !== exclude);
}

/** The page's URL: branch-scoped, e.g. "/dasarahalli/back-pain-clinic/". */
export function clinicPath(c: Clinic): string {
  return \`/\${c.area}/\${c.condition}-clinic/\`;
}

/** Resolve a "/<area>/<condition>-clinic" pair back to its clinic. */
export function clinicByPath(area: string, sub: string): Clinic | undefined {
  return clinics.find((c) => c.area === area && \`\${c.condition}-clinic\` === sub);
}

/** The condition clinics at one branch — for that branch's location page. */
export function clinicsForArea(area: string): Clinic[] {
  return clinics.filter((c) => c.area === area);
}
`);

// ---------------------------------------------------------- content pages

const content = [];
for (const [slug, name] of CONTENT) {
  const r = await grab(`/${slug}/`);
  content.push({
    slug, name, group: GROUP[slug] || 'Conditions',
    title: r.h1, metaTitle: r.metaTitle,
      metaDesc: r.metaDesc || leadDescription(r.sections.flatMap(x => x.paragraphs)),
    img: /logo/i.test(r.img) ? '' : mediaUrl(r.img),
    sections: r.sections, faqs: r.faqs,
  });
}

fs.writeFileSync(path.join(ROOT, 'data/contentPages.ts'), `// GENERATED by scripts/migrate-pages.mjs — edit that, not this.
//
// The remaining standalone pages: core marketing (About, Contact,
// Testimonials, Media, Video Spotlight, Affiliates, the Conditions index),
// the management team, the education pages, and the long-tail symptom pages.
//
// All keep their live slug. \`group\` only drives the breadcrumb.

${SHARED_TYPES}
export type ContentPage = {
  slug: string;
  name: string;
  /** Breadcrumb section: "About", "Conditions" or "Education". */
  group: string;
  title: string;
  metaTitle: string;
  metaDesc: string;
  img: string;
  sections: PageSection[];
  faqs: PageFaq[];
};

export const contentPages: ContentPage[] = [
${content.map(c => {
  const { secs, faqs } = serialise(c);
  return `  {
    slug: ${q(c.slug)},
    name: ${q(c.name)},
    group: ${q(c.group)},
    title: ${q(c.title)},
    metaTitle: ${q(c.metaTitle)},
    metaDesc: ${q(c.metaDesc)},
    img: ${q(c.img)},
    sections: [
${secs}
    ],
    faqs: [
${faqs}
    ],
  },`;
}).join('\n')}
];

export function contentBySlug(slug: string): ContentPage | undefined {
  return contentPages.find((c) => c.slug === slug);
}
`);

report(all.map(r => ({ ...r, label: r.path })));
console.log(`\nwrote data/staff.ts (${staff.length}), data/clinics.ts (${clinics.length} + hub), data/contentPages.ts (${content.length})`);
console.log('staff without a photo:', staff.filter(s => !s.img).length);
console.log('staff with no bio    :', staff.filter(s => !s.sections.length).map(s => s.slug).join(', ') || 'none');
