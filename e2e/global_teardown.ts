import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const isLocalURL = (value: string) => {
  try {
    const hostname = new URL(value).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

export default function globalTeardown() {
  const baseURL = process.env.E2E_BASE_URL;
  const apiURL = process.env.E2E_API_URL;
  const allowUnsafeTarget = process.env.E2E_ALLOW_PRODUCTION === "true";

  if (!baseURL || !apiURL) {
    console.log("[E2E teardown] Skipping database cleanup: E2E_BASE_URL and E2E_API_URL are required.");
    return;
  }

  if ((!isLocalURL(baseURL) || !isLocalURL(apiURL)) && !allowUnsafeTarget) {
    console.log("[E2E teardown] Skipping database cleanup: non-local target was not explicitly allowed.");
    return;
  }

  const teardownDir = path.dirname(fileURLToPath(import.meta.url));
  const backendRoot = path.resolve(teardownDir, "../../Backend");

  execSync("npm run cleanup:e2e", {
    cwd: backendRoot,
    env: {
      ...process.env,
      E2E_MODE: "true",
    },
    stdio: "inherit",
  });
}
