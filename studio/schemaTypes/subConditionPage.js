import { str, txt, pic } from "./fields.js";
import { video } from "./conditionPage.js";

// One per sub-condition page (/knee-pain/knee-osteoarthritis/, ...), 45 of
// them, migrated from the WordPress site. The address is fixed by the website.
export const subConditionPage = {
  name: "subConditionPage",
  title: "Sub-condition page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Google" },
  ],
  orderings: [{ title: "Condition", name: "parent", by: [{ field: "parent", direction: "asc" }, { field: "name", direction: "asc" }] }],
  fields: [
    str("parent", "Condition page", { readOnly: true, group: "content", description: "The condition this page sits under. Set by the website." }),
    { name: "slug", type: "slug", readOnly: true, group: "content", description: "The page address. Set by the website." },
    str("name", "Short name", { group: "content", description: "Used on cards, links and the breadcrumb." }),
    str("title", "Main heading", { group: "content" }),
    { ...pic("img", "Main picture"), group: "content" },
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
};
