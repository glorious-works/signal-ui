import { execFileSync } from "node:child_process";

// Builds the React fixtures before any test, even when an already running demo server is reused.
export default function globalSetup() {
  execFileSync(process.execPath, ["scripts/build-fixtures.mjs"], { stdio: "inherit" });
}
