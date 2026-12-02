import { defineConfig, devices } from "@playwright/test";

// Post-deploy checks: the read-only site specs, run against an already-running
// server instead of a local build. The deploy job points DEPLOY_BASE_URL at the
// origin through an SSH tunnel (Cloudflare 403s GitHub's runners, and the
// origin's security group only admits Cloudflare on 80/443).
const baseURL = process.env.DEPLOY_BASE_URL;
if (!baseURL) throw new Error("DEPLOY_BASE_URL is required, e.g. http://localhost:3000");

export default defineConfig({
  testDir: "./tests",
  testMatch: "site.spec.ts",
  fullyParallel: false,
  workers: 1,
  // One retry absorbs a network blip across the tunnel; a real break fails twice.
  retries: 1,
  reporter: "line",
  use: { baseURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
