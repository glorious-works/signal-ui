import { expect, test } from "@playwright/test";

test.describe("Signal UI pickers under strict CSP", () => {
  test("selects date, mechanical time, and time zone with zero cookies or storage", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
    await page.goto("/demo/");

    // Date picker: open, step to next month, pick day 15
    await page.locator("#demo-date").click();
    await page.getByRole("button", { name: "Next month" }).click();
    await page.locator(".gw-cal-day[data-iso='2027-01-15']").click();
    await expect(page.locator("#demo-date")).toHaveAttribute("data-date", "2027-01-15");

    // Time picker: direct HH:MM typing + Enter
    await page.locator("#demo-time").click();
    const directTime = page.locator("#demo-time-direct");
    await directTime.fill("19:37");
    await directTime.press("Enter");
    await expect(page.locator("#demo-time")).toHaveAttribute("data-time", "19:37");

    // Zone picker: rejects ambiguous abbreviation, accepts Tokyo
    await page.locator("#demo-zone").click();
    const search = page.getByLabel("Search time zone");
    await search.fill("IST");
    await expect(page.locator(".gw-zone-empty")).toContainText("ambiguous");
    await search.fill("Tokyo");
    await page.getByRole("option", { name: /Tokyo, Japan/ }).click();
    await expect(page.locator("#demo-zone")).toHaveAttribute("data-zone", "Asia/Tokyo");
    await expect(page.getByTestId("readout")).toHaveText("2027-01-15 19:37 Asia/Tokyo");

    // Zero cookies, zero storage, zero CSP/console errors
    const storage = await page.evaluate(() => ({
      cookie: document.cookie,
      ls: window.localStorage.length,
      ss: window.sessionStorage.length,
    }));
    expect(storage).toEqual({ cookie: "", ls: 0, ss: 0 });
    expect(errors).toEqual([]);
  });

  test("supports roving arrow-key navigation, upward desktop flip, and Escape focus restoration @webkit", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
    await page.goto("/demo/");

    // Date calendar keyboard arrow nav + Escape restores focus
    await page.locator("#demo-date").click();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".gw-cal-day[data-iso='2026-12-26']")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator("#demo-date")).toBeFocused();

    // Closed-trigger time nudge with ArrowUp
    await page.locator("#demo-time").focus();
    await page.keyboard.press("ArrowUp");
    await expect(page.locator("#demo-time")).toHaveAttribute("data-time", "09:15");

    // Lower-fold time picker flips upward inside desktop viewport without inline styles
    await page.locator("#demo-bottom-time").click();
    const bottomPopover = page.locator("#demo-bottom-time ~ .gw-popover-time");
    await expect(bottomPopover).toBeVisible();
    await expect(bottomPopover).toHaveClass(/gw-is-above/);
    const box = await bottomPopover.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);
    expect(await bottomPopover.getAttribute("style")).toBeNull();
    await page.keyboard.press("Escape");
    await expect(page.locator("#demo-bottom-time")).toBeFocused();
  });

  test("presents mobile bottom sheets cleanly at 375x812 with zero horizontal overflow @webkit", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
    await page.goto("/demo/");

    for (const id of ["#demo-date", "#demo-time", "#demo-zone"]) {
      await page.locator(id).click();
      const popover = page.locator(`${id} ~ .gw-popover`);
      await expect(popover).toBeVisible();
      const box = await popover.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(375);
      expect(box!.y + box!.height).toBeLessThanOrEqual(812);
      await page.keyboard.press("Escape");
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

test("calendar buttons, keys and direct input respect both date limits @webkit", async ({ page }) => {
  await page.goto("/demo/");
  const trigger = page.locator("#demo-date");
  const input = page.getByLabel("Jump to date");
  for (const [date, direction, key, pageKey] of [
    ["1970-01-01", "Previous", "ArrowLeft", "PageUp"],
    ["9999-12-31", "Next", "ArrowRight", "PageDown"],
  ] as const) {
    await trigger.click();
    await input.fill(date);
    await expect(trigger).toHaveAttribute("data-date", date);
    await expect(page.getByRole("button", { name: direction + " month" })).toBeDisabled();
    await expect(page.getByRole("button", { name: direction + " year" })).toBeDisabled();
    await input.fill("1969-12-31");
    await expect(input).toHaveValue(date);
    await page.keyboard.press("Escape");
    await trigger.click();
    for (const step of [key, pageKey, "Shift+" + pageKey]) {
      await page.keyboard.press(step);
      await expect(page.locator(".gw-cal-day[tabindex='0']")).toHaveAttribute("data-iso", date);
      await expect(page.locator(".gw-cal-day[tabindex='0']")).toBeFocused();
    }
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("data-date", date);
  }
});

test("hour arrows follow the grid and the current zone is visible on reopen @webkit", async ({ page }) => {
  await page.goto("/demo/");
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.locator("#demo-time").click();
    const hour = page.getByRole("dialog").locator(".gw-time-hour-grid [tabindex='0']");
    await hour.focus();
    await page.keyboard.press("ArrowDown");
    await expect(hour).toHaveText(width === 375 ? "13" : "15");
    await expect(hour).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(hour).toHaveText("09");
    await page.keyboard.press("Escape");
    const zone = page.locator("#demo-zone");
    await zone.click();
    await page.getByLabel("Search time zone").fill("Tokyo");
    await page.keyboard.press("Enter");
    await zone.click();
    const selected = page.getByRole("option", { selected: true });
    await expect(selected).toContainText("Tokyo");
    await expect(selected).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(zone).toBeFocused();
  }
});

test.describe("coarse pointers", () => {
  test.use({ hasTouch: true });

  test("calendar targets fit without horizontal scrolling", async ({ page }) => {
    await page.goto("/demo/");
    for (const width of [1280, 375, 360, 320]) {
      await page.setViewportSize({ width, height: 812 });
      await page.locator("#demo-date").tap();
      const dialog = page.getByRole("dialog");
      const small = await dialog.locator("button,input").evaluateAll((nodes) =>
        nodes.filter((node) => {
          const rect = node.getBoundingClientRect();
          return rect.width < 44 || rect.height < 44;
        }).map((node) => node.className),
      );
      expect(small, String(width)).toEqual([]);
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      await page.keyboard.press("Escape");
    }
  });
});
