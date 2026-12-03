const CATEGORIES = [
  "Back Pain", "Knee Pain", "Neck Pain", "Shoulder Pain", "Hip Pain", "Elbow Pain",
  "Hand & Wrist Pain", "Foot & Ankle Pain", "Headaches", "Chronic Pain", "Nutrition", "General",
];

const youtube = (name, title) => ({
  name,
  title,
  type: "string",
  description: "The YouTube video id: the part after v= in the link, e.g. dQw4w9WgXcQ",
});

export const blogPost = {
  name: "blogPost",
  title: "Blog post",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "Details" },
    { name: "media", title: "Video" },
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  fields: [
    { name: "title", type: "string", group: "content", validation: (r) => r.required() },
    {
      name: "slug",
      type: "slug",
      group: "meta",
      description: "The web address: /blog/<slug>/. Do not change it on a published post: old links and Google would break.",
      options: { source: "title", maxLength: 180 },
      validation: (r) => r.required(),
    },
    { name: "category", type: "string", group: "meta", options: { list: CATEGORIES }, validation: (r) => r.required() },
    {
      name: "author",
      type: "object",
      group: "meta",
      fields: [
        { name: "name", type: "string" },
        { name: "quals", type: "string", title: "Qualifications" },
      ],
    },
    { name: "publishedAt", title: "Date", type: "date", group: "meta", validation: (r) => r.required() },
    { name: "readMins", title: "Minutes to read", type: "number", group: "meta" },
    { name: "excerpt", type: "text", rows: 3, group: "meta", description: "Shown on cards and used as the Google description." },
    { name: "heroImage", title: "Main picture", type: "image", group: "content" },
    { name: "heroImgUrl", title: "Existing main picture path", type: "string", group: "content", description: "Filled in for migrated posts. An uploaded main picture wins." },
    { name: "intro", type: "blockContent", group: "content", description: "The paragraphs before the first heading." },
    { name: "introFigures", title: "Pictures after the intro", type: "array", of: [{ type: "figure" }], group: "content" },
    {
      name: "sections",
      type: "array",
      group: "content",
      of: [
        {
          name: "section",
          type: "object",
          fields: [
            { name: "heading", type: "string", validation: (r) => r.required() },
            { name: "id", type: "string", title: "Anchor", description: "Used in the table of contents link. Lowercase words joined by dashes." },
            { name: "body", type: "blockContent" },
            { name: "figures", title: "Pictures", type: "array", of: [{ type: "figure" }] },
            youtube("youtube", "Video in this section"),
            {
              name: "cta",
              title: "Call to action after this section",
              type: "object",
              fields: [
                { name: "heading", type: "string" },
                { name: "sub", type: "string" },
              ],
            },
          ],
          preview: { select: { title: "heading" } },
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
          fields: [
            { name: "q", title: "Question", type: "string" },
            { name: "a", title: "Answer", type: "text", rows: 4 },
            { name: "bullets", type: "array", of: [{ type: "string" }] },
          ],
          preview: { select: { title: "q" } },
        },
      ],
    },
    {
      name: "related",
      title: "Related posts",
      type: "array",
      group: "content",
      of: [{ type: "reference", to: [{ type: "blogPost" }] }],
      validation: (r) => r.max(4),
    },
    youtube("topVideo", "Video under the title"),
    youtube("introVideo", "Video after the intro"),
    {
      name: "videos",
      title: "Videos at the end",
      type: "array",
      group: "media",
      of: [{ type: "object", fields: [{ name: "id", type: "string", title: "YouTube id" }, { name: "title", type: "string" }] }],
    },
    { name: "sortIndex", type: "number", hidden: true, description: "Migrated posts' original order, to break ties between posts with the same date." },
    { name: "legacyPath", type: "string", group: "meta", readOnly: true, description: "The address this post had on the old WordPress site." },
  ].map((f) => (f.group || !f.name ? f : { ...f, group: "media" })),
  preview: { select: { title: "title", subtitle: "category", media: "heroImage" } },
};
