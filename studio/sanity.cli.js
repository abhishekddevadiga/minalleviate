import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "cp17rdst",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // `npm run deploy` publishes the studio at https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || "alleviate",
  // The hosted studio's id, from its first deploy (2026-12-03). Keeps later
  // deploys from asking which application to update.
  deployment: { appId: "ds985w8avbjyku2plfmb8z0t" },
});
