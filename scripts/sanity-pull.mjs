// Pull the content editors manage in Sanity into the site's data files, before
// `next build` (it runs as npm's `prebuild`). The pages stay fully static: a
// publish in Sanity triggers a Vercel rebuild (see README, "Sanity"), and this
// script brings the new content into that build.
//
// Writes data/cms/blog-posts.json, doctors.json and locations.json in the
// exact shapes the site already reads, and one file per page document
// (home.json, site.json, ...) that data/*.ts lays over the local copy
// (lib/cms.ts). When
// SANITY_PROJECT_ID is not set it does nothing, and the site uses its local
// copies (data/blog-posts.json, data/local/*.ts).
//
// If Sanity is configured but cannot be reached, the build FAILS rather than
// quietly publishing the old local content over what editors changed.
//
//   SANITY_PROJECT_ID   the project id (sanity.io/manage)
//   SANITY_DATASET      default "production"
//   SANITY_READ_TOKEN   only needed if the dataset is private
//   SANITY_PULL_FILE    test mode: read an ndjson export instead of the API

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { toHTML, escapeHTML, uriLooksSafe } from "@portabletext/to-html";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";
const pullFile = process.env.SANITY_PULL_FILE;

if (!projectId && !pullFile) {
  console.log("[sanity] SANITY_PROJECT_ID not set: using the local content files.");
  process.exit(0);
}

// Page documents and the file each type is written to. A type there is one of
// is written as that document; a type with one document per page (`bySlug`)
// as an object keyed by the page's slug.
const PAGES = {
  siteSettings: { file: "site.json" },
  homePage: { file: "home.json" },
  conditionPage: { file: "conditions.json", bySlug: true },
};

const { contentModules, typeName, fileName } = await import("../studio/content-modules.mjs");
const CONTENT_TYPES = Object.keys(contentModules).map(typeName);

// ------------------------------------------------------------------ fetch

async function fetchDocs() {
  if (pullFile) {
    return readFileSync(pullFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  }
  // Published documents only: drafts live under the drafts. prefix.
  const types = ["blogPost", "doctor", "location", "subConditionPage", "treatmentPage", "contentPage", "staffProfile", "clinicPage", "patientReview", ...Object.keys(PAGES), ...CONTENT_TYPES];
  const query = `*[_type in ${JSON.stringify(types)} && !(_id in path("drafts.**"))]`;
  const url = `https://${projectId}.api.sanity.io/v2025-01-01/data/query/${dataset}?query=${encodeURIComponent(query)}&perspective=published`;
  const headers = process.env.SANITY_READ_TOKEN ? { authorization: `Bearer ${process.env.SANITY_READ_TOKEN}` } : {};
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`Sanity answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).result;
}

// ------------------------------------------------------------------ helpers

/** "image-abc123-1200x800-jpg" -> its CDN url and size. */
function asset(image) {
  const ref = image?.asset?._ref;
  const m = /^image-([a-f0-9]+)-(\d+)x(\d+)-(\w+)$/.exec(ref ?? "");
  if (!m) return undefined;
  return {
    src: `https://cdn.sanity.io/images/${projectId}/${dataset}/${m[1]}-${m[2]}x${m[3]}.${m[4]}`,
    width: Number(m[2]),
    height: Number(m[3]),
  };
}

const components = {
  types: {
    // Kept whole on import. Editors are trusted; the HTML is their own.
    htmlTable: ({ value }) => value.html ?? "",
  },
  marks: {
    underline: ({ children }) => `<u>${children}</u>`,
    link: ({ children, value }) => {
      const href = value?.href ?? "";
      if (!uriLooksSafe(href)) return children;
      const external = /^https?:/i.test(href) && !/^https?:\/\/(www\.)?alleviatepainclinic\.com/i.test(href);
      const rel = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${escapeHTML(href)}"${rel}>${children}</a>`;
    },
  },
};
const html = (blocks) => (blocks?.length ? toHTML(blocks, { components, onMissingComponent: false }) : "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-08-21" -> "Aug 21, 2026" */
const showDate = (iso) => (iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}` : "");

const categorySlug = (label) => label.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const figures = (list) =>
  (list ?? [])
    .map((f) => {
      const a = asset(f.image);
      const src = a?.src ?? f.src;
      if (!src) return undefined;
      return clean({ src, alt: f.alt ?? "", width: a?.width ?? f.width, height: a?.height ?? f.height });
    })
    .filter(Boolean);

/** Drop empty values, so the JSON matches the hand-written shapes (absent, not ""). */
const clean = (o) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length)));
const slug = (d) => d.slug?.current;

// ------------------------------------------------------------------ build

const docs = await fetchDocs().catch((e) => {
  console.error(`[sanity] could not load content: ${e.message}`);
  process.exit(1);
});

const of = (type) => docs.filter((d) => d._type === type && slug(d));
const postSlugById = new Map(of("blogPost").map((d) => [d._id, slug(d)]));

const posts = of("blogPost")
  .sort(
    (a, b) =>
      (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || (a.sortIndex ?? -1) - (b.sortIndex ?? -1),
  )
  .map((p) =>
    clean({
      slug: slug(p),
      legacyPath: p.legacyPath,
      title: p.title,
      category: p.category ?? "General",
      categorySlug: categorySlug(p.category ?? "General"),
      author: { name: p.author?.name ?? "Alleviate Pain Clinic", quals: p.author?.quals ?? "" },
      date: showDate(p.publishedAt),
      readMins: p.readMins ?? Math.max(1, Math.round(JSON.stringify(p.sections ?? []).length / 1500)),
      heroImg: asset(p.heroImage)?.src ?? p.heroImgUrl ?? "",
      topVideo: p.topVideo,
      introFigures: figures(p.introFigures),
      introVideo: p.introVideo,
      videos: (p.videos ?? []).map((v) => ({ id: v.id, title: v.title ?? "" })),
      excerpt: p.excerpt ?? "",
      intro: html(p.intro),
      sections: (p.sections ?? []).map((s, i) => ({
        heading: "",
        html: "",
        ...clean({
          id: s.id || categorySlug(s.heading ?? `section-${i + 1}`),
          heading: s.heading ?? "",
          html: html(s.body),
          youtube: s.youtube,
          figures: figures(s.figures),
          cta: s.cta?.heading ? { heading: s.cta.heading, sub: s.cta.sub ?? "" } : undefined,
        }),
      })),
      faqs: (p.faqs ?? []).map((f) => clean({ q: f.q ?? "", a: f.a ?? "", bullets: f.bullets })),
      related: (p.related ?? []).map((r) => postSlugById.get(r._ref)).filter(Boolean),
    }),
  )
  // The template reads these unconditionally; keep them present even when empty.
  .map((p) => ({ excerpt: "", intro: "", heroImg: "", sections: [], faqs: [], related: [], ...p }));

const doctors = of("doctor")
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  .map((d) =>
    clean({
      slug: slug(d),
      name: d.name,
      quals: d.quals ?? "",
      img: asset(d.photo)?.src ?? d.imgUrl,
      title: d.title ?? "",
      expertise: d.expertise ?? [],
      bio: d.bio ?? "",
      metaDesc: d.metaDesc ?? "",
      education: d.education,
      experience: d.experience,
      awards: d.awards,
      caseVolume: d.caseVolume?.map(({ value, label }) => ({ value, label })),
      testimonials: d.testimonials?.map(({ quote, name }) => ({ quote, name })),
    }),
  )
  .map((d) => ({ expertise: [], ...d }));

const locations = of("location")
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
  .map((l) =>
    clean({
      slug: slug(l),
      name: l.name,
      area: l.area ?? "",
      address: l.address ?? "",
      street: l.street ?? "",
      postalCode: l.postalCode ?? "",
      phone: l.phone ?? "",
      phoneHref: `tel:${(l.phone ?? "").replace(/[^\d+]/g, "")}`,
      hours: l.hours ?? "",
      metaDesc: l.metaDesc ?? "",
      intro: l.intro ?? "",
      googleUrl: l.googleUrl ?? "",
      placeId: l.placeId,
      rating: l.rating?.score ? { score: l.rating.score, count: l.rating.count ?? 0, checkedOn: l.rating.checkedOn ?? "" } : undefined,
    }),
  );

// Never publish an empty site because a dataset is empty or a query is wrong.
for (const [name, list] of [["blog posts", posts], ["doctors", doctors], ["clinics", locations]]) {
  if (!list.length) {
    console.error(`[sanity] no ${name} came back from Sanity. Run the content import first (studio/README.md).`);
    process.exit(1);
  }
}

/**
 * A page document -> the plain shape the site reads: Sanity's own fields
 * (_id, _key, ...) dropped, every picture turned into its address, empty
 * values dropped so the local copy fills them.
 */
function plain(v) {
  if (Array.isArray(v)) return v.map(plain).filter((x) => x !== undefined);
  if (v && typeof v === "object") {
    if (v._type === "photo") return asset(v.image)?.src ?? (v.url || undefined);
    const out = {};
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith("_")) continue;
      const y = plain(x);
      if (y !== undefined && y !== null && y !== "" && !(Array.isArray(y) && !y.length)) out[k] = y;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return v;
}

const write = (file, data) => writeFileSync(join(root, "data", "cms", file), JSON.stringify(data, null, 1) + "\n");
write("blog-posts.json", posts);
write("doctors.json", doctors);
write("locations.json", locations);
// Sub-condition and treatment pages: article-shaped, so converted by hand like
// the posts. Keyed by slug, or "parent/slug" under a hub.
/** Rich text -> the migrated body shape: one {t, text, html?} per paragraph or list item. */
function articleBody(blocks) {
  const body = [];
  for (const b of blocks ?? []) {
    if (b._type !== "block") continue;
    const text = (b.children ?? []).map((c) => c.text ?? "").join("");
    if (!text.trim()) continue;
    const t = b.listItem ? "li" : "p";
    const wrapped = html([{ ...b, listItem: undefined, level: undefined, style: "normal" }]);
    const inner = wrapped.replace(/^<p>([\s\S]*)<\/p>$/, "$1");
    body.push(inner === escapeHTML(text) ? { t, text } : { t, text, html: inner });
  }
  return body;
}
/** An article-shaped page (sub-condition, treatment) -> the shape data/*.ts reads. */
const articlePage = (d, extra = {}) => {
  const up = asset(d.img?.image);
  return clean({
    name: d.name,
    title: d.title,
    metaTitle: d.metaTitle,
    metaDesc: d.metaDesc,
    img: up?.src ?? d.img?.url,
    imgWidth: up?.width,
    imgHeight: up?.height,
    ...extra,
    sections: (d.sections ?? []).map((s) => {
      const body = articleBody(s.body);
      return clean({
        heading: s.heading,
        level: s.level && s.level > 2 ? s.level : undefined,
        paragraphs: body.filter((x) => x.t === "p").map((x) => x.text),
        bullets: body.filter((x) => x.t === "li").map((x) => x.text),
        figures: figures(s.figures),
        body,
      });
    }),
    faqs: (d.faqs ?? []).map((f) => clean({ q: f.q ?? "", a: f.a ?? "", bullets: f.bullets })),
    videos: (d.videos ?? []).map((v) => ({ id: v.id, title: v.title ?? "" })),
    reviews: (d.reviews ?? []).map((r) => ({ name: r.name ?? "", quote: r.quote ?? "" })),
  });
};
const keyOf = (d) => (d.parent ? `${d.parent}/${slug(d)}` : slug(d));
const subConditions = Object.fromEntries(of("subConditionPage").map((d) => [keyOf(d), articlePage(d)]));
const treatmentPages = Object.fromEntries(
  of("treatmentPage").map((d) => [
    keyOf(d),
    articlePage(d, { blurb: d.blurb, cardImg: asset(d.cardImg?.image)?.src ?? d.cardImg?.url }),
  ]),
);
write("sub-conditions.json", subConditions);
write("treatments.json", treatmentPages);
write("content-pages.json", Object.fromEntries(of("contentPage").map((d) => [slug(d), articlePage(d)])));
write("staff.json", Object.fromEntries(of("staffProfile").map((d) => [slug(d), articlePage(d)])));
// The Google reviews, in the shape of data/reviews/master.json (absent -> null).
const REVIEW_FIELDS = ["branch", "name", "date", "strength", "primaryCondition", "secondaryCondition", "bodyPart", "suitableForWebsite"];
write(
  "reviews.json",
  docs
    .filter((d) => d._type === "patientReview")
    .sort((a, b) => (a.id ?? 0) - (b.id ?? 0))
    .map((r) => ({
      id: r.id,
      ...Object.fromEntries(REVIEW_FIELDS.map((k) => [k, r[k] ?? null])),
      rating: r.rating ?? 5,
      text: r.text ?? "",
      prp: !!r.prp,
      regenerative: !!r.regenerative,
    })),
);
write("clinic-pages.json", Object.fromEntries(of("clinicPage").map((d) => [slug(d), articlePage(d)])));

// Content modules (data/aboutPage.ts, ...): one file each, read by fromCms().
// A collection module's file holds its pages under the export's name, by slug.
for (const [mod, { collection }] of Object.entries(contentModules)) {
  const type = typeName(mod);
  let data;
  if (collection) {
    const pages = of(type);
    data = pages.length ? { [collection]: Object.fromEntries(pages.map((d) => [slug(d), plain({ ...d, slug: undefined }) ?? {}])) } : {};
  } else {
    const doc = docs.find((d) => d._type === type);
    data = (doc && plain(doc)) ?? {};
  }
  writeFileSync(join(root, "data", "cms", "content", fileName(mod)), JSON.stringify(data, null, 1) + "\n");
}

// A page not imported yet is written as {}, and the site uses its local copy.
const pages = [];
for (const [type, { file, bySlug }] of Object.entries(PAGES)) {
  if (bySlug) {
    const list = of(type);
    write(file, Object.fromEntries(list.map((d) => [slug(d), plain({ ...d, slug: undefined }) ?? {}])));
    if (list.length) pages.push(`${list.length} ${type}`);
  } else {
    const doc = docs.find((d) => d._type === type);
    write(file, (doc && plain(doc)) ?? {});
    if (doc) pages.push(type);
  }
}
console.log(
  `[sanity] pulled ${posts.length} posts, ${doctors.length} doctors, ${locations.length} clinics` +
    `, ${Object.keys(subConditions).length} sub-condition pages, ${Object.keys(treatmentPages).length} treatment pages` +
    (pages.length ? `, and ${pages.join(", ")}.` : ". No page documents yet: run the Sanity import."),
);
