import type { Page } from "@playwright/test";

/** Collect page errors and console errors, including CSP violations. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") errors.push(m.text());
  });
  return errors;
}

function rgb(color: string): number[] {
  const legacy = color.match(/rgba?\(([^)]+)\)/);
  if (legacy) return legacy[1]!.split(/[ ,/]+/).filter(Boolean).map(Number).slice(0, 3);
  const modern = color.match(/color\(srgb ([^)]+)\)/);
  if (modern) return modern[1]!.split(/[ /]+/).filter(Boolean).slice(0, 3).map((v) => Number(v) * 255);
  throw new Error(`Unparsed colour ${color}`);
}

function luminance(color: string): number {
  const [r, g, b] = rgb(color).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** WCAG contrast ratio between two opaque computed CSS colours. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return Math.round(((x! + 0.05) / (y! + 0.05)) * 100) / 100;
}
