import { str, txt, pic } from "./fields.js";
import { video } from "./conditionPage.js";

// The article-shaped pages migrated from WordPress: a heading, a picture, then
// sections of rich text with their pictures, FAQs, videos and reviews. The
// address is fixed by the website.
const articlePage = ({ name, title, parentTitle, extra = [] }) => ({
  name,
  title,
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Google" },
  ],
  orderings: [{ title: "Condition", name: "parent", by: [{ field: "parent", direction: "asc" }, { field: "name", direction: "asc" }] }],
  fields: [
    str("parent", parentTitle, { readOnly: true, group: "content", description: "The page this one sits under. Set by the website." }),
    { name: "slug", type: "slug", readOnly: true, group: "content", description: "The page address. Set by the website." },
    str("name", "Short name", { group: "content", description: "Used on cards, links and the breadcrumb." }),
    str("title", "Main heading", { group: "content" }),
    { ...pic("img", "Main picture"), group: "content" },
    ...extra,
    {
      name: "sections",
      type: "array",
      group: "content",
      of: [
        {
          name: "articleSection",
          title: "Section",
          type: "object",
          fields: [
            str("heading", "Heading", { description: "Leave empty for the opening text before the first heading." }),
            {
              name: "level",
              title: "Heading size",
              type: "number",
              options: { list: [{ title: "Normal", value: 2 }, { title: "Smaller (sub-heading)", value: 3 }, { title: "Smallest", value: 4 }] },
            },
            { name: "body", title: "Text", type: "blockContent" },
            { name: "figures", title: "Pictures", type: "array", of: [{ type: "figure" }] },
          ],
          preview: { select: { title: "heading" }, prepare: ({ title }) => ({ title: title || "(Opening text)" }) },
        },
      ],
    },
    {
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "content",
      of: [
        {
          name: "faq",
          type: "object",
          fields: [str("q", "Question"), txt("a", "Answer", 4), { name: "bullets", type: "array", of: [{ type: "string" }] }],
          preview: { select: { title: "q" } },
        },
      ],
    },
    { name: "videos", title: "Videos", type: "array", group: "content", of: [video] },
    {
      name: "reviews",
      title: "Patient reviews",
      type: "array",
      group: "content",
      of: [{ name: "review", type: "object", fields: [str("name", "Patient name"), txt("quote", "Review", 4)], preview: { select: { title: "name", subtitle: "quote" } } }],
    },
    str("metaTitle", "Google title", { group: "meta" }),
    txt("metaDesc", "Google description", 3, { group: "meta" }),
    str("legacyPath", "Old WordPress address", { group: "meta", readOnly: true }),
  ],
  preview: { select: { title: "name", subtitle: "parent", media: "img.image" } },
});

/** /knee-pain/knee-osteoarthritis/ and the other 44. */
export const subConditionPage = articlePage({ name: "subConditionPage", title: "Sub-condition page", parentTitle: "Condition page" });

/** The 5 treatment hubs, 7 standalone therapies and the procedures under each hub. */
export const treatmentPage = articlePage({
  name: "treatmentPage",
  title: "Treatment page",
  parentTitle: "Treatment hub",
  extra: [
    str("kind", "Type", {
      readOnly: true,
      group: "content",
      options: { list: [{ title: "Hub", value: "hub" }, { title: "Procedure", value: "inner" }, { title: "Standalone therapy", value: "standalone" }] },
    }),
    txt("blurb", "Card summary", 2, { group: "content", description: "Shown on the treatment cards." }),
    { ...pic("cardImg", "Card picture"), group: "content", description: "Leave empty to use the main picture." },
  ],
});

/** About, contact, testimonials, symptom and education pages migrated from WordPress (/about-us/, ...). */
export const contentPage = articlePage({
  name: "contentPage",
  title: "Other page",
  parentTitle: "Under",
  extra: [str("group", "Breadcrumb section", { readOnly: true, group: "content" })],
});

/** The staff profile pages (/dr-akhila/, ...). The ten doctors have their own, richer "Doctor" documents. */
export const staffProfile = articlePage({ name: "staffProfile", title: "Staff profile", parentTitle: "Under" });

/** "Knee pain clinic in Whitefield" and the other condition × branch pages (/whitefield/knee-pain-clinic/, ...). */
export const clinicPage = articlePage({
  name: "clinicPage",
  title: "Clinic page",
  parentTitle: "Under",
  extra: [str("area", "Branch", { readOnly: true, group: "content" }), str("condition", "Condition", { readOnly: true, group: "content" })],
});
