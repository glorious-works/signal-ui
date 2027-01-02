import { expect, test, type Page } from "@playwright/test";
import { contrast, watchErrors } from "./helpers";

const CREAM = "rgb(255, 248, 231)";
const DARK_SURFACE = "rgb(22, 26, 38)";
const CLOCK = new Date("2026-12-17T10:00:00Z");

async function open(page: Page, scheme: "light" | "dark" = "light") {
  await page.emulateMedia({ colorScheme: scheme });
  await page.clock.install({ time: CLOCK });
  await page.goto("/demo/themes.html");
}

const bg = (page: Page, selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
const setRootTheme = (page: Page, theme: string | null) =>
  page.evaluate((t) => {
    const root = document.getElementById("theme-root")!;
    if (t) root.setAttribute("data-gw-theme", t);
    else root.removeAttribute("data-gw-theme");
  }, theme);

test.describe("themes", () => {
  test("pages with no setting stay light on a dark device", async ({ page }) => {
    await open(page, "dark");
    for (const id of ["#t-date", "#t-time", "#t-zone"]) {
      await expect.poll(() => bg(page, id)).toBe(CREAM);
    }
    await page.goto("/demo/");
    await expect.poll(() => bg(page, "#demo-date")).toBe(CREAM);
  });

  test("explicit, automatic, nested and simultaneous themes: the closest setting wins @webkit", async ({ page }) => {
    const errors = watchErrors(page);
    await open(page, "light");
    await expect.poll(() => bg(page, "#side-light")).toBe(CREAM);
    await expect.poll(() => bg(page, "#side-dark")).toBe(DARK_SURFACE);
    await expect.poll(() => bg(page, "#side-auto")).toBe(CREAM);
    await expect.poll(() => bg(page, "#nest-dark")).toBe(DARK_SURFACE);
    await expect.poll(() => bg(page, "#nest-light")).toBe(CREAM);
    await expect.poll(() => bg(page, "#own-light")).toBe(CREAM);
    await expect(page.locator("#own-light").locator("..")).toHaveAttribute("data-gw-theme", "light");

    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => bg(page, "#side-light")).toBe(CREAM);
    await expect.poll(() => bg(page, "#side-dark")).toBe(DARK_SURFACE);
    await expect.poll(() => bg(page, "#side-auto")).toBe(DARK_SURFACE);
    await expect.poll(() => bg(page, "#nest-light")).toBe(CREAM);
    await expect.poll(() => bg(page, "#own-light")).toBe(CREAM);
    // The native date input follows the theme's colour scheme.
    await setRootTheme(page, "dark");
    await page.locator("#t-date").click();
    expect(await page.locator("#t-date-direct").evaluate((el) => getComputedStyle(el).colorScheme)).toBe("dark");
    await setRootTheme(page, "light");
    expect(await page.locator("#t-date-direct").evaluate((el) => getComputedStyle(el).colorScheme)).toBe("light");
    expect(errors).toEqual([]);
  });

  test("switching themes while open keeps the dialog, focus, selection and draft @webkit", async ({ page }) => {
    await open(page);
    // Time: an in-progress draft survives.
    await page.locator("#t-time").click();
    const draft = page.locator("#t-time-direct");
    await draft.fill("19:3");
    await setRootTheme(page, "dark");
    await expect(page.locator("#t-time ~ .gw-popover")).toBeVisible();
    await expect(draft).toBeFocused();
    await expect(draft).toHaveValue("19:3");
    expect(await bg(page, "#t-time ~ .gw-popover")).toBe(DARK_SURFACE);
    await page.keyboard.press("Escape");

    // Zone: the query and active option survive.
    await page.locator("#t-zone").click();
    const search = page.getByLabel("Search time zone");
    await search.fill("Tok");
    await page.keyboard.press("ArrowDown");
    const active = await search.getAttribute("aria-activedescendant");
    await setRootTheme(page, "auto");
    await setRootTheme(page, "light");
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("Tok");
    await expect(search).toHaveAttribute("aria-activedescendant", active!);
    expect(await bg(page, "#t-zone ~ .gw-popover")).toBe(CREAM);
    await page.keyboard.press("Escape");

    // Date: the roving focus and selection survive.
    await page.locator("#t-date").click();
    await page.keyboard.press("ArrowRight");
    await setRootTheme(page, "dark");
    await expect(page.locator(".gw-cal-day[data-iso='2026-12-26']")).toBeFocused();
    await expect(page.locator(".gw-cal-day.gw-is-selected")).toHaveAttribute("data-iso", "2026-12-25");
  });

  for (const theme of ["light", "dark"] as const) {
    test(`${theme} theme meets contrast minimums`, async ({ page }) => {
      await open(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await setRootTheme(page, theme);
      const ratio = async (fg: string, fgProp: string, back: string, backProp = "backgroundColor") => {
        const [a, b] = await page.evaluate(
          ([f, fp, bk, bp]) => {
            const style = (sel: string) => getComputedStyle(document.querySelector(sel)!) as unknown as Record<string, string>;
            return [style(f!)[fp!]!, style(bk!)[bp!]!];
          },
          [fg, fgProp, back, backProp],
        );
        return contrast(a, b);
      };

      // Closed trigger: text, and its boundary against the trigger and the host panel.
      expect(await ratio("#t-date", "color", "#t-date")).toBeGreaterThanOrEqual(4.5);
      expect(await ratio("#t-date", "borderTopColor", "#t-date")).toBeGreaterThanOrEqual(3);
      expect(await ratio("#t-date", "borderTopColor", "#theme-root")).toBeGreaterThanOrEqual(3);

      await page.locator("#t-date").focus();
      await page.keyboard.press("Enter");
      const pop = "#t-date ~ .gw-popover";
      expect(await ratio(pop, "color", pop)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-cal-weekdays`, "color", pop)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-cal-day.gw-is-past`, "color", pop)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-cal-day.gw-is-selected`, "color", `${pop} .gw-cal-day.gw-is-selected`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-cal-day.gw-is-today`, "borderTopColor", pop)).toBeGreaterThanOrEqual(3);
      expect(await ratio(`${pop} .gw-cal-month`, "color", `${pop} .gw-cal-head`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-cal-direct label`, "color", pop)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-quick-chip`, "color", `${pop} .gw-quick-chip`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${pop} .gw-quick-chip`, "borderTopColor", `${pop} .gw-cal-quick`)).toBeGreaterThanOrEqual(3);
      expect(await ratio(`${pop} .gw-cal-direct-input`, "borderTopColor", pop)).toBeGreaterThanOrEqual(3);
      // The roving day's focus ring sits on the popover surface.
      expect(await ratio(`${pop} .gw-cal-day:focus`, "outlineColor", pop)).toBeGreaterThanOrEqual(3);
      expect(await ratio(pop, "borderTopColor", "#theme-root")).toBeGreaterThanOrEqual(3);
      await page.keyboard.press("Escape");

      await page.locator("#t-time").click();
      const tp = "#t-time ~ .gw-popover";
      expect(await ratio(`${tp} .gw-time-direct-label`, "color", `${tp} .gw-time-top-band`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-time-direct-input`, "color", `${tp} .gw-time-direct-input`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-time-cell.gw-is-selected`, "color", `${tp} .gw-time-cell.gw-is-selected`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-time-cell:not(.gw-is-selected)`, "color", `${tp} .gw-time-cell:not(.gw-is-selected)`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-popover-subhead`, "color", tp)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-popover-done`, "color", `${tp} .gw-popover-done`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${tp} .gw-time-direct-input`, "outlineColor", `${tp} .gw-time-top-band`)).toBeGreaterThanOrEqual(3);
      await page.keyboard.press("Escape");

      await page.locator("#t-zone").click();
      const zp = "#t-zone ~ .gw-popover";
      const activeOpt = `${zp} .gw-zone-option[aria-selected='true']`;
      expect(await ratio(`${zp} .gw-zone-search-input`, "color", `${zp} .gw-zone-search-bar`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${activeOpt} .gw-zone-option-main`, "color", activeOpt)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${activeOpt} .gw-zone-option-detail`, "color", activeOpt)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${activeOpt}`, "outlineColor", activeOpt)).toBeGreaterThanOrEqual(3);
      expect(await ratio(`${zp} .gw-zone-option:not([aria-selected='true']) .gw-zone-option-iana`, "color", zp)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${zp} .gw-zone-local-badge`, "color", `${zp} .gw-zone-local-badge`)).toBeGreaterThanOrEqual(4.5);
      expect(await ratio(`${zp} .gw-zone-search-bar`, "outlineColor", `${zp} .gw-zone-search-bar`)).toBeGreaterThanOrEqual(3);
    });

    test(`${theme} theme keeps overlapping day states distinct`, async ({ page }) => {
      await open(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await setRootTheme(page, theme);
      await page.locator("#t-date").click();
      const day = (iso: string) => page.locator(`.gw-cal-day[data-iso='${iso}']`);
      const look = (iso: string) =>
        day(iso).evaluate((el) => {
          const s = getComputedStyle(el);
          return [s.backgroundColor, s.color, s.borderTopColor, s.boxShadow, s.fontWeight].join("|");
        });
      const selected = await look("2026-12-25");
      const todayLook = await look("2026-12-17");
      const past = await look("2026-12-10");
      const plain = await look("2026-12-22");
      await day("2026-12-22").hover();
      const hovered = await look("2026-12-22");
      expect(new Set([selected, todayLook, past, plain, hovered]).size).toBe(5);

      // Selected today keeps its today ring, distinct from selected alone.
      await page.getByLabel("Jump to date").fill("2026-12-17");
      await page.mouse.move(0, 0);
      const selectedToday = await look("2026-12-17");
      expect(selectedToday).not.toBe(selected);
      expect(selectedToday.split("|")[2]).toBe(todayLook.split("|")[2]);
      expect(selectedToday.split("|")[0]).toBe(selected.split("|")[0]);

      // A selected day also shows when it is hovered, in the past, or both.
      await day("2026-12-17").hover();
      const selectedTodayHovered = await look("2026-12-17");
      await page.getByLabel("Jump to date").fill("2026-12-10");
      await page.mouse.move(0, 0);
      const selectedPast = await look("2026-12-10");
      await day("2026-12-10").hover();
      const selectedPastHovered = await look("2026-12-10");
      await page.getByLabel("Jump to date").fill("2026-12-25");
      await day("2026-12-25").hover();
      const selectedHovered = await look("2026-12-25");
      const looks = [selected, todayLook, past, plain, hovered, selectedToday, selectedHovered, selectedTodayHovered, selectedPast, selectedPastHovered];
      expect(new Set(looks).size).toBe(looks.length);
      const [pastFill, pastText] = selectedPast.split("|");
      expect(contrast(pastText!, pastFill!)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(pastFill!, await bg(page, "#t-date ~ .gw-popover"))).toBeGreaterThanOrEqual(3);

      // Disabled triggers differ from enabled ones.
      await page.keyboard.press("Escape");
      const trigger = page.locator("#t-time");
      const enabled = await trigger.evaluate((el) => getComputedStyle(el).backgroundColor + getComputedStyle(el).opacity);
      await trigger.evaluate((el) => ((el as HTMLButtonElement).disabled = true));
      const disabled = await trigger.evaluate((el) => getComputedStyle(el).backgroundColor + getComputedStyle(el).opacity);
      expect(disabled).not.toBe(enabled);
    });
  }

  test("forced colors and reduced motion still apply", async ({ page }) => {
    await open(page);
    await setRootTheme(page, "dark");
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    expect(await page.locator("#t-date").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await page.locator("#t-date").click();
    const selected = await page.locator(".gw-cal-day.gw-is-selected").evaluate((el) => {
      const st = getComputedStyle(el);
      return { adjust: st.forcedColorAdjust, bg: st.backgroundColor };
    });
    expect(selected.adjust).toBe("none");
    expect(selected.bg).not.toBe("rgb(254, 201, 78)");
    expect(await page.locator("#t-date ~ .gw-popover").evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe("solid");
    // A past selection keeps the system highlight.
    await page.getByLabel("Jump to date").fill("2026-12-10");
    expect(await bg(page, "#t-date ~ .gw-popover .gw-cal-day.gw-is-selected")).toBe(selected.bg);
    await page.keyboard.press("Escape");

    // Every line of the highlighted zone uses the system text colour, in both themes, hovered or not.
    for (const theme of ["light", "dark"]) {
      await setRootTheme(page, theme);
      await page.locator("#t-zone").click();
      const active = page.locator("#t-zone ~ .gw-popover .gw-zone-option[aria-selected='true']");
      for (const hover of [false, true]) {
        if (hover) await active.hover();
        const { back, colours } = await active.evaluate((el) => ({
          back: getComputedStyle(el).backgroundColor,
          colours: [".gw-zone-option-main", ".gw-zone-option-iana", ".gw-zone-option-detail"].map((s) => getComputedStyle(el.querySelector(s)!).color),
        }));
        expect(new Set(colours).size).toBe(1);
        expect(contrast(colours[0]!, back)).toBeGreaterThanOrEqual(4.5);
      }
      await page.keyboard.press("Escape");
    }
  });
});
