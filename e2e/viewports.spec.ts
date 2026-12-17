import { expect, test, type Page } from "@playwright/test";
import { watchErrors } from "./helpers";

const SIZES: [number, number][] = [
  [320, 812],
  [360, 812],
  [375, 812],
  [760, 800],
  [1280, 800],
];
const PICKERS = ["#demo-date", "#demo-time", "#demo-zone", "#demo-bottom-time"];

/** The popover fits the viewport, nothing scrolls sideways, and on phones the sheet paints above its backdrop. */
async function checkOpen(page: Page, id: string, width: number, height: number) {
  const popover = page.locator(`${id} ~ .gw-popover`);
  await expect(popover).toBeVisible();
  const box = (await popover.boundingBox())!;
  expect(box.x, `${id} left at ${width}`).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, `${id} right at ${width}`).toBeLessThanOrEqual(width);
  expect(box.y, `${id} top at ${width}`).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, `${id} bottom at ${width}`).toBeLessThanOrEqual(height);
  const backdrop = page.locator(".gw-popover-backdrop");
  if (width < 640) {
    await expect(backdrop).toBeVisible();
    const onTop = await popover.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 12));
    });
    expect(onTop, `${id} sheet paints above the backdrop at ${width}`).toBe(true);
  } else {
    await expect(backdrop).toHaveCount(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

test("every picker fits each viewport, desktop to 320px @webkit", async ({ page }) => {
  const errors = watchErrors(page);
  await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
  await page.goto("/demo/");
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    for (const id of PICKERS) {
      await page.locator(id).scrollIntoViewIfNeeded();
      await page.locator(id).click();
      await checkOpen(page, id, width, height);
      await page.keyboard.press("Escape");
      await expect(page.locator(id)).toBeFocused();
      await expect(page.locator(".gw-popover-backdrop")).toHaveCount(0);
    }
  }
  expect(errors).toEqual([]);
});

test.describe("coarse pointers at every width", () => {
  test.use({ hasTouch: true });

  test("every target in every picker is at least 44 by 44 @webkit", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-17T10:00:00Z") });
    await page.goto("/demo/");
    for (const [width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      for (const id of ["#demo-date", "#demo-time", "#demo-zone"]) {
        await page.locator(id).tap();
        const trigger = (await page.locator(id).boundingBox())!;
        expect(trigger.height, `${id} trigger at ${width}`).toBeGreaterThanOrEqual(44);
        const dialog = page.locator(`${id} ~ .gw-popover`);
        const small = await dialog.locator("button,input,[role='option']").evaluateAll((nodes) =>
          nodes
            .filter((node) => {
              const rect = node.getBoundingClientRect();
              return rect.width > 0 && (rect.width < 44 || rect.height < 44);
            })
            .map((node) => `${node.className} ${Math.round(node.getBoundingClientRect().width)}x${Math.round(node.getBoundingClientRect().height)}`),
        );
        expect(small, `${id} at ${width}`).toEqual([]);
        expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
        await page.keyboard.press("Escape");
      }
    }
  });
});

test("direct 19:37 entry on a phone closes the sheet and restores focus @webkit", async ({ page }) => {
  await page.goto("/demo/");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#demo-time").click();
  const direct = page.locator("#demo-time-direct");
  await expect(direct).toBeFocused();
  await direct.fill("1937");
  await direct.press("Enter");
  await expect(page.locator("#demo-time")).toHaveAttribute("data-time", "19:37");
  await expect(page.locator("#demo-time")).toBeFocused();
});
