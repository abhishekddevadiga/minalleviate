import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes, singletons } from "./schemaTypes/index.js";

const singletonTypes = new Set(singletons.map((s) => s.type));

export default defineConfig({
  name: "alleviate",
  title: "Alleviate Pain Clinic",
  // A project id is public: it appears in every API URL.
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "cp17rdst",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      // Pages there is one of (the home page, the site settings) open straight
      // from the sidebar; the rest are lists.
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            ...singletons.map((s) =>
              S.listItem().title(s.title).id(s.type).child(S.document().schemaType(s.type).documentId(s.type)),
            ),
            S.divider(),
            ...S.documentTypeListItems().filter((item) => !singletonTypes.has(item.getId())),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    // No "create new" for a page there is only one of.
    templates: (templates) => templates.filter((t) => !singletonTypes.has(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      singletonTypes.has(schemaType) ? actions.filter((a) => !["duplicate", "delete", "unpublish"].includes(a.action)) : actions,
  },
});
