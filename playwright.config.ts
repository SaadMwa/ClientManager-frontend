import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:5173";
const apiURL = process.env.E2E_API_URL || "http://127.0.0.1:5000/api";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  globalTeardown: "./e2e/global_teardown.ts",
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: process.env.E2E_START_SERVERS
    ? [
        {
          command: "cmd /c npm run start",
          cwd: "../Backend",
          url: `${apiURL.replace(/\/api$/, "")}/health`,
          reuseExistingServer: true,
          timeout: 30_000,
        },
        {
          command: `cmd /c set VITE_API_URL=${apiURL}&& npm run dev -- --host 127.0.0.1`,
          url: baseURL,
          reuseExistingServer: true,
          timeout: 30_000,
        },
      ]
    : undefined,
});

