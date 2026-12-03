// One-time copy of the website's existing content into Sanity.
//
// Reads the site's current data (blog posts, doctors, clinics, the home page
// and the site settings) and writes
// studio/import.ndjson, one Sanity document per line. Then:
//
//   npx sanity dataset import import.ndjson production --replace
//
// Document ids are derived from slugs, so running it again updates the same
// documents instead of creating duplicates. Run from the studio folder:
//
//   node scripts/build-import.mjs
//
// Needs Node 22.18+ (it imports the site's .ts data files directly).

import { createHash } from "node:crypto";
import { register } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { htmlToBlocks } from "@portabletext/block-tools";
import { Schema } from "@sanity/schema";
import { JSDOM } from "jsdom";
import { schemaTypes } from "../schemaTypes/index.js";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..", "..");
const out = join(here, "..", "import.ndjson");

// The site's data modules import each other as "@/data/...": resolve that.
register("./site-loader.mjs", import.meta.url);

const posts = JSON.parse(readFileSync(join(site, "data", "blog-posts.json"), "utf8"));
const { localDoctors } = await import(join(site, "data", "local", "doctors.ts"));
const { localLocations } = await import(join(site, "data", "local", "locations.ts"));
const { localSite } = await import(join(site, "data", "local", "site.ts"));
const { localHome } = await import(join(site, "data", "local", "home.ts"));
const { localConditionPages } = await import(join(site, "data", "conditionPages.ts"));
const { localInnerConditions } = await import(join(site, "data", "innerConditions.ts"));
const { localTreatments } = await import(join(site, "data", "treatments.ts"));
const { localContentPages } = await import(join(site, "data", "contentPages.ts"));
const { localStaffProfiles } = await import(join(site, "data", "staff.ts"));
const { localClinics } = await import(join(site, "data", "clinics.ts"));
const { contentModules, typeName } = await import("../content-modules.mjs");

// ------------------------------------------------------------------ helpers

let n = 0;
const key = () => (++n).toString(36).padStart(6, "0");
const keyed = (arr) => (arr ?? []).map((x) => ({ _key: key(), ...x }));
const postId = (slug) => `post-${createHash("sha1").update(slug).digest("hex").slice(0, 24)}`;

const schema = Schema.compile({ name: "alleviate", types: schemaTypes });
const blockType = schema
  .get("blogPost")
  .fields.find((f) => f.name === "intro").type;

// Tables have no Portable Text equivalent the editor handles well, so each is
// kept whole as an `htmlTable` block and written back out as-is.
const rules = [
  {
    deserialize(el, _next, block) {
      if (el.nodeName?.toLowerCase() !== "table") return undefined;
      return block({ _type: "htmlTable", _key: key(), html: el.outerHTML });
    },
  },
];

// One DOM for the whole run: a fresh JSDOM per fragment (thousands of them)
// runs a GitHub runner out of memory.
const parser = new new JSDOM("").window.DOMParser();

const toBlocks = (html) =>
  html && html.trim()
    ? htmlToBlocks(`<body>${html}</body>`, blockType, {
        parseHtml: (h) => parser.parseFromString(h, "text/html"),
        rules,
        keyGenerator: key,
      })
    : [];

const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
/** "Aug 21, 2026" -> "2026-08-21" */
function isoDate(s) {
  const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(s ?? "");
  if (!m) return undefined;
  return `${m[3]}-${String(MONTHS[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
}

const figures = (list) => keyed((list ?? []).map((f) => ({ _type: "figure", src: f.src, alt: f.alt, width: f.width, height: f.height })));
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)));

/** True when `t` is, or is built on, the schema type called `name`. */
function isType(t, name) {
  for (let x = t; x; x = x.type) if (x.name === name) return true;
  return false;
}

/**
 * The site's own content shape -> a Sanity document of schema type `t`,
 * guided by the schema: a picture path becomes a `photo`, list items get the
 * _key and _type Sanity needs, and fields the schema does not have (icons,
 * positions: they stay in code) are left out.
 */
function toSanity(value, t) {
  if (value === undefined || value === null) return undefined;
  if (isType(t, "photo")) return typeof value === "string" ? { _type: "photo", url: value } : undefined;
  if (t.jsonType === "array") {
    const member = t.of[0];
    return value.map((v) => {
      const item = toSanity(v, member);
      return member.jsonType === "object" ? { _key: key(), _type: member.name, ...item } : item;
    });
  }
  if (t.jsonType === "object") {
    const out = {};
    for (const f of t.fields) {
      // The slug is set by the caller; skipping absent fields also avoids
      // resolving built-in types (slug, image) this compiled schema lacks.
      if (f.name === "slug" || value[f.name] === undefined) continue;
      const v = toSanity(value[f.name], f.type);
      if (v !== undefined) out[f.name] = v;
    }
    return out;
  }
  return value;
}

const page = (type, content) => ({ _id: type, _type: type, ...toSanity(content, schema.get(type)) });

// ------------------------------------------------------------------ documents

const docs = [];

const bySlug = new Map(posts.map((p) => [p.slug, p]));
posts.forEach((p, i) => {
  docs.push(
    clean({
      _id: postId(p.slug),
      _type: "blogPost",
      title: p.title,
      slug: { _type: "slug", current: p.slug },
      category: p.category,
      author: p.author ? { name: p.author.name, quals: p.author.quals } : undefined,
      publishedAt: isoDate(p.date),
      // Several posts share a date; the order the site listed them in breaks the tie.
      sortIndex: i,
      readMins: Number(p.readMins) || undefined,
      excerpt: p.excerpt,
      heroImgUrl: p.heroImg,
      intro: toBlocks(p.intro),
      introFigures: figures(p.introFigures),
      topVideo: p.topVideo,
      introVideo: p.introVideo,
      videos: keyed(p.videos),
      sections: keyed(
        (p.sections ?? []).map((s) =>
          clean({
            _type: "section",
            id: s.id,
            heading: s.heading,
            body: toBlocks(s.html),
            figures: figures(s.figures),
            youtube: s.youtube,
            cta: s.cta,
          }),
        ),
      ),
      faqs: keyed((p.faqs ?? []).map((f) => clean({ _type: "faq", q: f.q, a: f.a, bullets: f.bullets }))),
      related: keyed(
        (p.related ?? []).filter((s) => bySlug.has(s)).map((s) => ({ _type: "reference", _ref: postId(s) })),
      ),
      legacyPath: p.legacyPath,
    }),
  );
});

localDoctors.forEach((d, i) => {
  docs.push(
    clean({
      _id: `doctor-${d.slug}`,
      _type: "doctor",
      name: d.name,
      slug: { _type: "slug", current: d.slug },
      order: i + 1,
      title: d.title,
      quals: d.quals,
      imgUrl: d.img,
      expertise: d.expertise,
      bio: d.bio,
      metaDesc: d.metaDesc,
      education: d.education,
      experience: d.experience,
      awards: d.awards,
      caseVolume: keyed(d.caseVolume),
      testimonials: keyed(d.testimonials),
    }),
  );
});

localLocations.forEach((l, i) => {
  docs.push(
    clean({
      _id: `location-${l.slug}`,
      _type: "location",
      name: l.name,
      slug: { _type: "slug", current: l.slug },
      order: i + 1,
      area: l.area,
      address: l.address,
      street: l.street,
      postalCode: l.postalCode,
      phone: l.phone,
      hours: l.hours,
      intro: l.intro,
      metaDesc: l.metaDesc,
      googleUrl: l.googleUrl,
      placeId: l.placeId,
      rating: l.rating,
    }),
  );
});

docs.push(page("siteSettings", localSite));
docs.push(page("homePage", localHome));
for (const [slug, p] of Object.entries(localConditionPages)) {
  docs.push({ ...page("conditionPage", p), _id: `conditionPage-${slug}`, slug: { _type: "slug", current: slug } });
}

const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** A migrated section's body ({t: "p" | "li", text, html?}[]) -> HTML, list items grouped. */
function bodyHtml(items) {
  let html = "";
  let inList = false;
  for (const x of items ?? []) {
    const inner = x.html ?? esc(x.text);
    if (x.t === "li" && !inList) (html += "<ul>"), (inList = true);
    if (x.t !== "li" && inList) (html += "</ul>"), (inList = false);
    html += x.t === "li" ? `<li>${inner}</li>` : `<p>${inner}</p>`;
  }
  return inList ? html + "</ul>" : html;
}

/** A migrated article-shaped page (sub-condition, treatment) -> its document. */
const articleDoc = (type, c, extra = {}) =>
  clean({
    _id: `${type}-${c.parent ? `${c.parent}-` : ""}${c.slug}`,
    _type: type,
    parent: c.parent,
    slug: { _type: "slug", current: c.slug },
    legacyPath: c.legacyPath,
    name: c.name,
    title: c.title,
    metaTitle: c.metaTitle,
    metaDesc: c.metaDesc,
    img: c.img ? { _type: "photo", url: c.img } : undefined,
    ...extra,
    sections: keyed(
      c.sections.map((s) =>
        clean({ _type: "articleSection", heading: s.heading, level: s.level, body: toBlocks(bodyHtml(s.body)), figures: figures(s.figures) }),
      ),
    ),
    faqs: keyed(c.faqs.map((f) => clean({ _type: "faq", q: f.q, a: f.a, bullets: f.bullets }))),
    videos: keyed((c.videos ?? []).map((v) => ({ _type: "video", ...v }))),
    reviews: keyed((c.reviews ?? []).map((r) => ({ _type: "review", ...r }))),
  });

for (const c of localInnerConditions) docs.push(articleDoc("subConditionPage", c));
for (const c of localContentPages) docs.push(articleDoc("contentPage", c, { group: c.group }));
for (const c of localStaffProfiles) docs.push(articleDoc("staffProfile", { ...c, faqs: [] }));
for (const c of localClinics) docs.push(articleDoc("clinicPage", c, { area: c.area, condition: c.condition }));

// The Google reviews, one document each, keeping their number as the id.
const masterReviews = JSON.parse(readFileSync(join(site, "data", "reviews", "master.json"), "utf8"));
for (const r of masterReviews) docs.push(clean({ _id: `review-${r.id}`, _type: "patientReview", ...r }));

// The content modules (data/aboutPage.ts, ...): one document each holding the
// values the module exports, or one per page for a collection
// (studio/content-modules.mjs).
for (const [mod, { exports, collection }] of Object.entries(contentModules)) {
  const m = await import(join(site, "data", `${mod}.ts`));
  const type = typeName(mod);
  if (collection) {
    for (const [slug, value] of Object.entries(m[collection])) {
      docs.push({ ...page(type, value), _id: `${type}-${slug}`, slug: { _type: "slug", current: slug } });
    }
  } else {
    docs.push(page(type, Object.fromEntries(exports.map((k) => [k, m[k]]))));
  }
}

for (const t of localTreatments) {
  docs.push(
    articleDoc("treatmentPage", t, {
      kind: t.kind,
      blurb: t.blurb,
      cardImg: t.cardImg ? { _type: "photo", url: t.cardImg } : undefined,
    }),
  );
}

writeFileSync(out, docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
const count = (t) => docs.filter((d) => d._type === t).length;
console.log(`Wrote ${docs.length} documents to ${out}: ${count("blogPost")} posts, ${count("doctor")} doctors, ${count("location")} clinics, ${count("conditionPage")} condition pages, ${count("subConditionPage")} sub-condition pages, ${count("treatmentPage")} treatment pages, ${count("contentPage")} other pages, ${count("staffProfile")} staff profiles, ${count("clinicPage")} clinic pages, ${count("patientReview")} reviews, ${docs.filter((d) => d._type.endsWith("Content")).length} content-module documents, the home page and the site settings.`);
