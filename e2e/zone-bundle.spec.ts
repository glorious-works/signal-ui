import { expect, test } from "@playwright/test";
import { watchErrors } from "./helpers";

test.describe("zone-only bundle", () => {
  test("exposes three exports and a working picker under strict CSP @webkit", async ({ page }) => {
    const errors = watchErrors(page);
    await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
    await page.goto("/demo/zone.html");
    expect(await page.evaluate(() => Object.keys((window as unknown as { GloriousSignalUI: object }).GloriousSignalUI).sort())).toEqual([
      "canonicalZone",
      "createZonePicker",
      "zonePlaceName",
    ]);
    const trigger = page.locator("#zone-only");
    await expect(trigger).toHaveAttribute("aria-label", /^Switch time zone: /);
    await trigger.click();
    await page.getByLabel("Search time zone").fill("Tokyo");
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("data-zone", "Asia/Tokyo");
    await expect(page.getByTestId("readout")).toHaveText("Asia/Tokyo");
    await expect(page.locator("#zone-line")).toHaveText("Tokyo time");
    await expect(trigger).toBeFocused();
    await trigger.click();
    const selected = page.getByRole("option", { selected: true });
    await expect(selected).toContainText("Tokyo");
    await expect(selected).toBeInViewport({ ratio: 0.99 });
    const storage = await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length]);
    expect(storage).toEqual(["", 0, 0]);
    expect(errors).toEqual([]);
  });

  test.describe("in India", () => {
    test.use({ timezoneId: "Asia/Kolkata", locale: "en-IN" });

    test("the browser's legacy Asia/Calcutta name becomes Asia/Kolkata @webkit", async ({ page }) => {
      await page.goto("/demo/zone.html");
      const trigger = page.locator("#zone-only");
      await expect(trigger).toHaveAttribute("data-zone", "Asia/Kolkata");
      await expect(page.locator("#zone-line")).toHaveText("Kolkata time");
      await trigger.click();
      const local = page.getByRole("option").first();
      await expect(local).toContainText("Kolkata, India");
      await expect(local).toContainText("Local");
      await expect(local).toContainText("UTC+5:30");
      await page.getByLabel("Search time zone").fill("IST");
      await expect(page.locator(".gw-zone-empty")).toContainText("ambiguous");
    });
  });
});
