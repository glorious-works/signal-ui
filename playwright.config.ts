import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3221",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "london", use: { timezoneId: "Europe/London", locale: "en-GB" } },
    { name: "chicago", use: { timezoneId: "America/Chicago", locale: "en-US" } },
    { name: "sydney", use: { timezoneId: "Australia/Sydney", locale: "en-AU" } },
  ],
  webServer: {
    command: "node e2e/serve.mjs",
    url: "http://localhost:3221/demo/",
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
