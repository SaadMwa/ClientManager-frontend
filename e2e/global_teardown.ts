import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export default function globalTeardown() {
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
