import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:5173";
const apiURL = process.env.E2E_API_URL || "http://127.0.0.1:5000/api";
const frontendPort = new URL(baseURL).port || "5173";
const backendPort = new URL(apiURL).port || "5000";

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
          command: `cmd /c set E2E_MODE=true&& set PORT=${backendPort}&& npm run dev`,
          cwd: "../Backend",
          url: `${apiURL.replace(/\/api$/, "")}/health`,
          reuseExistingServer: false,
          timeout: 30_000,
        },
        {
          command: `cmd /c set VITE_API_URL=${apiURL}&& npm run dev -- --host 127.0.0.1 --port ${frontendPort} --strictPort`,
          url: baseURL,
          reuseExistingServer: false,
          timeout: 30_000,
        },
      ]
    : undefined,
});

