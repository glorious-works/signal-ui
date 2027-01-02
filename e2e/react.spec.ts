import { expect, test, type Page } from "@playwright/test";
import { watchErrors } from "./helpers";

// The fixture runs in React 18 and React 19, under Strict Mode unless ?strict=0.
type Fixture = Window["fixture"];
const fx = <T>(page: Page, fn: (f: Fixture) => T) => page.evaluate(`(${fn.toString()})(window.fixture)`) as Promise<T>;
const set = (page: Page, patch: Record<string, unknown>) => page.evaluate((p) => window.fixture.set(p as never), patch);
const log = (page: Page) => page.evaluate(() => window.fixture.log.join(" "));
const clearLog = (page: Page) => page.evaluate(() => void window.fixture.log.splice(0));

/** Tag a DOM node so a later check can prove it is the same node, not a rebuilt one. */
const mark = (page: Page, selector: string) => page.locator(selector).evaluate((el) => ((el as HTMLElement & { __mark?: number }).__mark = 1));
const marked = (page: Page, selector: string) => page.locator(selector).evaluate((el) => (el as HTMLElement & { __mark?: number }).__mark === 1);

for (const version of ["18", "19"]) {
  test.describe(`React ${version}`, () => {
    let errors: string[];

    test.beforeEach(async ({ page }) => {
      errors = watchErrors(page);
      await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
      await page.goto(`/demo/react.html?react=${version}`);
      await expect(page.locator("#r-zone")).toBeVisible();
    });

    test.afterEach(() => {
      expect(errors).toEqual([]);
    });

    test("Strict Mode mounts one trigger per picker and a remount leaves nothing behind @webkit", async ({ page }) => {
      for (const id of ["#r-date", "#r-time", "#r-zone"]) await expect(page.locator(id)).toHaveCount(1);
      await expect(page.locator(".gw-picker")).toHaveCount(3);
      expect(await page.evaluate(() => document.querySelector("#root")!.textContent!.includes("2026-12-25 09:00 Europe/London"))).toBe(true);

      await page.setViewportSize({ width: 375, height: 812 });
      await page.locator("#r-zone").click();
      await expect(page.locator(".gw-popover-backdrop")).toBeVisible();
      await set(page, { mounted: false });
      await expect(page.locator(".gw-picker, .gw-popover, .gw-popover-backdrop")).toHaveCount(0);
      expect(await log(page)).toBe("zone:open zone:close");
      // Document listeners went with the dialog: these neither throw nor reopen anything.
      await page.mouse.click(10, 10);
      await page.keyboard.press("Escape");
      await set(page, { mounted: true });
      for (const id of ["#r-date", "#r-time", "#r-zone"]) await expect(page.locator(id)).toHaveCount(1);
      await expect(page.locator(".gw-popover:visible")).toHaveCount(0);
    });

    test("option changes update the live pickers, including replacement callbacks and empty lists", async ({ page }) => {
      await mark(page, "#r-date");
      // Shortcuts: new labels, none, then the same labels with new results.
      await set(page, { variant: 1 });
      await page.locator("#r-date").click();
      await expect(page.locator("#r-date ~ .gw-popover .gw-quick-chip")).toHaveText(["In 2 days", "In a year"]);
      await page.keyboard.press("Escape");
      await set(page, { variant: 2 });
      await page.locator("#r-date").click();
      await expect(page.locator("#r-date ~ .gw-popover .gw-cal-quick")).toBeHidden();
      await page.keyboard.press("Escape");
      await set(page, { variant: 3 });
      await page.locator("#r-date").click();
      await page.getByRole("button", { name: "Tomorrow" }).click();
      await expect(page.locator("#r-date")).toHaveAttribute("data-date", "2026-12-20");

      // Presets: same label, new time.
      await page.locator("#r-time").click();
      await page.locator("#r-time ~ .gw-popover").getByRole("button", { name: "09:00" }).click();
      await expect(page.locator("#r-time")).toHaveAttribute("data-time", "10:15");
      await set(page, { variant: 1 });
      await page.locator("#r-time").click();
      await expect(page.locator("#r-time ~ .gw-popover .gw-time-presets .gw-quick-chip")).toHaveText(["08:00", "10:00", "16:00"]);
      await page.keyboard.press("Escape");

      // Featured zones and the browser zone: the legacy name is canonicalised.
      await set(page, { browserZone: "Asia/Calcutta" });
      await page.locator("#r-zone").click();
      await expect(page.getByRole("option")).toHaveText([/Kolkata, India.*Local/, /Tokyo, Japan/, /Paris, France/]);
      await page.keyboard.press("Escape");

      // The sample instant: explicit sampleMs wins over getSampleMs, and replacement callbacks apply.
      await set(page, { sampler: "winter" });
      await expect(page.locator("#r-zone-value")).toHaveText("London · GMT");
      await set(page, { sampler: "summer" });
      await expect(page.locator("#r-zone-value")).toHaveText("London · BST");
      await set(page, { sampleMs: Date.UTC(2027, 0, 15, 12) });
      await expect(page.locator("#r-zone-value")).toHaveText("London · GMT");

      // Presentation, labels and theme change in place.
      await set(page, { compact: true, theme: "dark", labelMode: "ariaLabel" });
      await expect(page.locator("#r-date").locator("..")).toHaveClass(/gw-is-compact/);
      await expect(page.locator("#r-date").locator("..")).toHaveAttribute("data-gw-theme", "dark");
      await expect(page.locator("#r-date")).toHaveAttribute("aria-label", "Event date: Sun 20 Dec 2026");
      await expect(page.locator("#r-date")).not.toHaveAttribute("aria-labelledby");
      await set(page, { labelMode: "labelId", theme: undefined });
      await expect(page.locator("#r-date")).toHaveAttribute("aria-labelledby", "r-date-label r-date-value");
      await expect(page.locator("#r-date")).not.toHaveAttribute("aria-label");
      await expect(page.locator("#r-date").locator("..")).not.toHaveAttribute("data-gw-theme");
      expect(await marked(page, "#r-date")).toBe(true);
    });

    test("trigger and list use the same instant across a DST change", async ({ page }) => {
      for (const [ms, abbr, offset] of [
        [Date.UTC(2027, 2, 28, 0, 59), "GMT", "UTC+0"],
        [Date.UTC(2027, 2, 28, 1, 0), "BST", "UTC+1"],
      ] as const) {
        await set(page, { sampleMs: ms });
        await expect(page.locator("#r-zone-value")).toHaveText(`London · ${abbr}`);
        await page.locator("#r-zone").click();
        await expect(page.getByRole("option", { name: /London, United Kingdom/ }).locator(".gw-zone-option-detail")).toHaveText(offset);
        // While open, a new instant re-times the list in place.
        await set(page, { sampleMs: ms === Date.UTC(2027, 2, 28, 0, 59) ? Date.UTC(2027, 2, 28, 1, 0) : Date.UTC(2027, 2, 28, 0, 59) });
        await expect(page.getByRole("option", { name: /London, United Kingdom/ }).locator(".gw-zone-option-detail")).toHaveText(offset === "UTC+0" ? "UTC+1" : "UTC+0");
        await page.keyboard.press("Escape");
      }
    });

    test("equivalent fresh arrays and callbacks keep the dialog, query, focus and draft @webkit", async ({ page }) => {
      for (const id of ["#r-date", "#r-time", "#r-zone"]) await mark(page, id);

      await page.locator("#r-zone").click();
      const search = page.getByLabel("Search time zone");
      await search.fill("Tok");
      await page.keyboard.press("ArrowDown");
      const active = await search.getAttribute("aria-activedescendant");
      for (let i = 0; i < 3; i++) await fx(page, (f) => f.rerender());
      await expect(search).toBeFocused();
      await expect(search).toHaveValue("Tok");
      await expect(search).toHaveAttribute("aria-activedescendant", active!);
      // With a query active, a new featured list leaves the results alone.
      await set(page, { variant: 1 });
      await expect(search).toHaveValue("Tok");
      await expect(search).toHaveAttribute("aria-activedescendant", active!);
      await page.keyboard.press("Escape");
      await set(page, { variant: 0 });

      await page.locator("#r-time").click();
      const draft = page.locator("#r-time-direct");
      await draft.fill("19:3");
      for (let i = 0; i < 3; i++) await fx(page, (f) => f.rerender());
      await expect(draft).toBeFocused();
      await expect(draft).toHaveValue("19:3");
      await page.keyboard.press("Escape");

      // The hour grid's tab stop stays where the arrow keys left it, not on the selected hour.
      await page.locator("#r-time").click();
      const hourStop = page.locator("#r-time ~ .gw-popover .gw-time-hour-grid [tabindex='0']");
      await hourStop.focus();
      await page.keyboard.press("ArrowRight");
      await set(page, { variant: 1 });
      await expect(page.locator("#r-time ~ .gw-popover .gw-time-presets .gw-quick-chip")).toHaveText(["08:00", "10:00", "16:00"]);
      await expect(hourStop).toHaveText("10");
      await expect(hourStop).toBeFocused();
      await page.keyboard.press("Escape");
      await set(page, { variant: 0 });
      await page.locator("#r-time").click();
      await expect(hourStop).toHaveText("09");
      await page.keyboard.press("Escape");

      await page.locator("#r-date").click();
      await page.keyboard.press("ArrowRight");
      await fx(page, (f) => f.rerender());
      await expect(page.locator(".gw-cal-day[data-iso='2026-12-26']")).toBeFocused();
      await page.keyboard.press("Escape");
      for (const id of ["#r-date", "#r-time", "#r-zone"]) expect(await marked(page, id)).toBe(true);
    });

    test("an active zone option that disappears falls back with its ARIA reference in step", async ({ page }) => {
      await set(page, { browserZone: "Europe/London" });
      await page.locator("#r-zone").click();
      const search = page.getByLabel("Search time zone");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option", { selected: true })).toContainText("Sydney");
      await set(page, { variant: 1 });
      const selected = page.getByRole("option", { selected: true });
      await expect(selected).toHaveCount(1);
      await expect(selected).toContainText("London");
      await expect(search).toHaveAttribute("aria-activedescendant", (await selected.getAttribute("id"))!);
      await expect(search).toBeFocused();
      // The focused shortcut chip goes too: focus moves back into the calendar.
      await page.keyboard.press("Escape");
      await set(page, { variant: 0 });
      await page.locator("#r-date").click();
      await page.getByRole("button", { name: "Tomorrow" }).focus();
      await set(page, { variant: 2 });
      await expect(page.locator(".gw-cal-day[tabindex='0']")).toBeFocused();
    });

    test("a new value while the zone list is open moves the current mark, not the active option", async ({ page }) => {
      await set(page, { browserZone: "Europe/London" });
      await page.locator("#r-zone").click();
      const search = page.getByLabel("Search time zone");
      const current = page.locator("#r-zone ~ .gw-popover .gw-zone-option.gw-is-current");
      await expect(current).toHaveText(/London/);
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      const active = await search.getAttribute("aria-activedescendant");
      await fx(page, (f) => f.values("2026-12-25", "09:00", "America/Chicago"));
      await expect(page.locator("#r-zone")).toHaveAttribute("data-zone", "America/Chicago");
      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(/Chicago/);
      await expect(search).toBeFocused();
      await expect(search).toHaveAttribute("aria-activedescendant", active!);
      // A zone that is not listed leaves nothing marked.
      await fx(page, (f) => f.values("2026-12-25", "09:00", "Asia/Tokyo"));
      await expect(current).toHaveCount(0);
    });

    test("rejected, transformed and programmatic values, with validation described", async ({ page }) => {
      // Rejected time: the trigger restores 09:00, and the error is described and announced.
      await page.locator("#r-time").click();
      await page.locator("#r-time-direct").fill("12:00");
      await page.keyboard.press("Enter");
      const time = page.locator("#r-time");
      await expect(time).toHaveAttribute("data-time", "09:00");
      await expect(time).toHaveAttribute("aria-invalid", "true");
      await expect(time).toHaveAttribute("aria-describedby", "r-time-help r-time-error");
      for (const id of ["r-time-help", "r-time-error"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
      await expect(page.getByRole("alert")).toContainText("Twelve o’clock is taken");
      await expect(time).toHaveAccessibleName("Time 09:00");
      // A valid edit clears it.
      await time.focus();
      await page.keyboard.press("ArrowUp");
      await expect(time).toHaveAttribute("data-time", "09:15");
      await expect(time).not.toHaveAttribute("aria-invalid");
      await expect(time).toHaveAttribute("aria-describedby", "r-time-help");

      // Transformed date and rejected zone.
      await page.locator("#r-date").click();
      await page.getByLabel("Jump to date").fill("2031-05-05");
      await expect(page.locator("#r-date")).toHaveAttribute("data-date", "2030-12-31");
      await expect(page.getByLabel("Jump to date")).toHaveValue("2030-12-31");
      await page.keyboard.press("Escape");
      await page.locator("#r-zone").click();
      await page.getByLabel("Search time zone").fill("UTC");
      await page.keyboard.press("Enter");
      await expect(page.locator("#r-zone")).toHaveAttribute("data-zone", "Europe/London");

      // Programmatic values update the triggers and never call onChange.
      const before = await fx(page, (f) => f.changes.length);
      await fx(page, (f) => f.values("2027-02-02", "07:45", "Asia/Tokyo"));
      await expect(page.locator("#r-date")).toHaveAttribute("data-date", "2027-02-02");
      await expect(page.locator("#r-time")).toHaveAttribute("data-time", "07:45");
      await expect(page.locator("#r-zone")).toHaveAttribute("data-zone", "Asia/Tokyo");
      await expect(page.getByTestId("readout")).toHaveText("2027-02-02 07:45 Asia/Tokyo");
      expect(await fx(page, (f) => f.changes.length)).toBe(before);
    });

    test("each open and close is reported once, however it happens @webkit", async ({ page }) => {
      await clearLog(page);
      const zone = page.locator("#r-zone");
      await zone.click(); // pointer
      await zone.click();
      await zone.focus();
      await page.keyboard.press("Enter"); // keyboard
      await page.keyboard.press("Escape");
      await expect(zone).toBeFocused();
      await zone.click();
      await page.mouse.click(5, 5); // outside
      await zone.click();
      await page.locator("#r-time").click(); // another picker
      await page.keyboard.press("Escape");
      await zone.click();
      await set(page, { disabled: true }); // disabling
      await expect(zone).toBeDisabled();
      await set(page, { disabled: false });
      await fx(page, (f) => f.handle("zone")!.open()); // imperative
      await expect(page.getByLabel("Search time zone")).toBeFocused();
      await fx(page, (f) => f.handle("zone")!.close());
      await expect(zone).toBeFocused();
      await fx(page, (f) => f.handle("zone")!.close()); // already closed: nothing
      await fx(page, (f) => f.handle("time")!.focus());
      await expect(page.locator("#r-time")).toBeFocused();
      expect(await log(page)).toBe(
        [
          "zone:open zone:close",
          "zone:open zone:close",
          "zone:open zone:close",
          "zone:open zone:close time:open time:close",
          "zone:open zone:close",
          "zone:open zone:close",
        ].join(" "),
      );
    });
  });
}

test("the non-React entry points never import React", async ({ page }) => {
  await page.goto("/demo/");
  for (const file of ["index.js", "pickers.js", "zones.js", "dates.js", "icons.js", "signal-ui.iife.js", "signal-ui.zone.iife.js"]) {
    const body = await (await page.request.get(`/dist/${file}`)).text();
    expect(body, file).not.toMatch(/from\s*["']react|require\(["']react/);
  }
});
