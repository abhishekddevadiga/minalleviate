const list = (name, title, description) => ({ name, title, type: "array", of: [{ type: "string" }], description });

export const doctor = {
  name: "doctor",
  title: "Doctor",
  type: "document",
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  fields: [
    { name: "name", type: "string", validation: (r) => r.required() },
    {
      name: "slug",
      type: "slug",
      description: "The profile address, e.g. dr-swagatesh-bastia. Do not change it once published.",
      options: { source: "name" },
      validation: (r) => r.required(),
    },
    {
      name: "order",
      type: "number",
      description: "Lower numbers show first. The first 7 doctors appear on every condition page.",
      validation: (r) => r.required(),
    },
    { name: "title", title: "Role", type: "string", description: "The line under the name." },
    { name: "quals", title: "Qualifications", type: "string" },
    { name: "photo", type: "image", options: { hotspot: true } },
    { name: "imgUrl", title: "Existing photo path", type: "string", description: "Filled in for migrated doctors. An uploaded photo wins." },
    list("expertise", "Focus areas", "Shown as pills."),
    { name: "bio", type: "text", rows: 10, description: "Leave an empty line between paragraphs." },
    { name: "metaDesc", title: "Google description", type: "text", rows: 3 },
    list("education", "Education"),
    list("experience", "Experience"),
    list("awards", "Awards and memberships"),
    {
      name: "caseVolume",
      title: "Case numbers",
      type: "array",
      of: [{ type: "object", fields: [{ name: "value", type: "string" }, { name: "label", type: "string" }] }],
    },
    {
      name: "testimonials",
      type: "array",
      of: [{ type: "object", fields: [{ name: "quote", type: "text", rows: 3 }, { name: "name", type: "string" }] }],
    },
  ],
  preview: { select: { title: "name", subtitle: "title", media: "photo" } },
};
