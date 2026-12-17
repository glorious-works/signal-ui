import { describe, expect, it } from "vitest";
import {
  addCalendarMonths,
  addCivilDays,
  civilDayDiff,
  formatCivilDate,
  formatTriggerDate,
  isValidCivilDate,
  parseCivilDate,
} from "./dates";

describe("civil date helpers", () => {
  it("validates and parses strict YYYY-MM-DD dates", () => {
    expect(isValidCivilDate(2026, 2, 28)).toBe(true);
    expect(isValidCivilDate(2026, 2, 29)).toBe(false);
    expect(isValidCivilDate(2028, 2, 29)).toBe(true);
    expect(parseCivilDate("2026-02-30")).toBeNull();
    expect(parseCivilDate("2026-12-25")).toEqual({ year: 2026, month: 12, day: 25 });
    expect(formatCivilDate({ year: 2026, month: 1, day: 5 })).toBe("2026-01-05");
  });

  it("computes civil day differences and additions cleanly", () => {
    expect(civilDayDiff({ year: 2026, month: 12, day: 24 }, { year: 2026, month: 12, day: 25 })).toBe(1);
    expect(civilDayDiff({ year: 2027, month: 3, day: 27 }, { year: 2027, month: 3, day: 29 })).toBe(2);
    expect(addCivilDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({ year: 2027, month: 1, day: 1 });
  });

  it("adds true calendar months and clamps month-end dates", () => {
    expect(addCalendarMonths({ year: 2026, month: 12, day: 17 }, 1)).toEqual({ year: 2027, month: 1, day: 17 });
    expect(addCalendarMonths({ year: 2027, month: 1, day: 31 }, 1)).toEqual({ year: 2027, month: 2, day: 28 });
    expect(addCalendarMonths({ year: 2028, month: 1, day: 31 }, 1)).toEqual({ year: 2028, month: 2, day: 29 });
  });

  it("formats short British trigger labels", () => {
    expect(formatTriggerDate("2026-12-18")).toBe("Fri 18 Dec 2026");
    expect(formatTriggerDate("bad")).toBe("Pick a date");
  });
});
