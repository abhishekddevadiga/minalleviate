// A picture on a page. Pictures copied over from the website keep their path in
// `url` (served from the website's own /images folder); upload a new one in
// `image` and it wins over `url`. scripts/sanity-pull.mjs turns this into the
// plain picture address the website uses.
export const photo = {
  name: "photo",
  title: "Picture",
  type: "object",
  options: { collapsible: false },
  fields: [
    { name: "image", type: "image", title: "Upload a picture", options: { hotspot: true } },
    {
      name: "url",
      type: "string",
      title: "Current picture",
      description: "The picture the website has now. Upload one above to replace it.",
    },
  ],
  preview: { select: { media: "image", title: "url" } },
};
