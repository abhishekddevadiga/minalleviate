// Rich text used by blog intros and sections. Kept to what the migrated
// WordPress copy actually uses: paragraphs, h3/h4, bullet and numbered lists,
// bold/italic/underline, links, and the odd table (stored as HTML).
export const blockContent = {
  name: "blockContent",
  title: "Rich text",
  type: "array",
  of: [
    {
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 3", value: "h3" },
        { title: "Heading 4", value: "h4" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Underline", value: "underline" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [
              {
                name: "href",
                type: "string",
                title: "URL",
                description: "A full https:// address, or a path on this site such as /knee-pain/",
              },
            ],
          },
        ],
      },
    },
    {
      name: "htmlTable",
      title: "Table (HTML)",
      type: "object",
      fields: [{ name: "html", type: "text", title: "Table HTML", rows: 8 }],
      preview: { prepare: () => ({ title: "Table" }) },
    },
  ],
};
