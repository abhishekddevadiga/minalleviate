import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes/index.js";

export default defineConfig({
  name: "alleviate",
  title: "Alleviate Pain Clinic",
  // A project id is public: it appears in every API URL.
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "cp17rdst",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
