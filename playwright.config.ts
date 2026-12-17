import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.mjs",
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
    // React lifecycle does not depend on the zone, so its fixture runs once in Chromium.
    { name: "chicago", testIgnore: /react\.spec/, use: { timezoneId: "America/Chicago", locale: "en-US" } },
    { name: "sydney", testIgnore: /react\.spec/, use: { timezoneId: "Australia/Sydney", locale: "en-AU" } },
    // WebKit runs the tests tagged @webkit: native date input, focus, mobile sheets and viewport fit.
    { name: "webkit", grep: /@webkit/, use: { browserName: "webkit", timezoneId: "Europe/London", locale: "en-GB" } },
  ],
  webServer: {
    command: "node e2e/serve.mjs",
    url: "http://localhost:3221/demo/",
    reuseExistingServer: !process.env.CI,
  },
});
