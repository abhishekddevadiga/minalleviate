// Small builders for the page schemas, so each page reads as a list of its
// sections.

export const HEADLINE_HELP = "Put *stars* around words to show them in the accent style, **two stars** for bold. A new line is a line break.";

export const str = (name, title, extra = {}) => ({ name, title, type: "string", ...extra });
export const txt = (name, title, rows = 3, extra = {}) => ({ name, title, type: "text", rows, ...extra });
export const headline = (name = "title", title = "Heading") => ({ name, title, type: "text", rows: 2, description: HEADLINE_HELP });
export const pic = (name, title) => ({ name, title, type: "photo" });
export const link = { name: "link", type: "object", fields: [str("label", "Text"), str("href", "Link", { description: "e.g. /about-us/ or https://..." })], preview: { select: { title: "label", subtitle: "href" } } };
export const links = (name, title) => ({ name, title, type: "array", of: [{ ...link, name: "link" }] });
export const strings = (name, title) => ({ name, title, type: "array", of: [{ type: "string" }] });

/** A section of a page: a collapsible group of fields. */
export const section = (name, title, fields, extra = {}) => ({
  name,
  title,
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields,
  ...extra,
});
