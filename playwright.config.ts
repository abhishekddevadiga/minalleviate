import { createHash } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

// PW_PORT lets parallel sessions (one git worktree each) run the suite side by
// side without two servers fighting over one port. 3123 when unset.
const PORT = Number(process.env.PW_PORT) || 3123;
export const LEAD_FILE = `test-results/leads-${PORT}.jsonl`;
export const LEAD_DB = `test-results/leads-${PORT}.db`;
/** The admin password on the test server. Only its SHA-256 goes in the env. */
export const ADMIN_PASSWORD = "test-admin-password";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1, // single worker keeps the per-IP rate-limiter deterministic
  reporter: "line",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    // Build + serve the production app the tests run against.
    command: `npm run build && npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    // The booking route's two copies (lib/leadStore.ts), somewhere a test
    // can write and read. The default is a root-only folder on the server.
    env: {
      LEAD_FILE,
      LEAD_DB,
      ADMIN_PASSWORD_SHA256: createHash("sha256").update(ADMIN_PASSWORD).digest("hex"),
    },
    timeout: 180_000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
