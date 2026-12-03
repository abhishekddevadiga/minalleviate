// A picture in an article. Migrated pictures keep their old path in `src`
// (served from the website's own /wp-content folder); a picture uploaded in
// the studio goes in `image` and wins over `src`.
export const figure = {
  name: "figure",
  title: "Picture",
  type: "object",
  fields: [
    { name: "image", type: "image", title: "Upload a picture" },
    { name: "src", type: "string", title: "Existing picture path", description: "Filled in for migrated pictures. Leave empty when uploading." },
    { name: "alt", type: "string", title: "Description for screen readers and Google" },
    { name: "width", type: "number", hidden: true },
    { name: "height", type: "number", hidden: true },
  ],
  preview: { select: { title: "alt", media: "image", subtitle: "src" } },
};
