import { describe, expect, it } from "vitest";
import {
  canonicalZone,
  cityById,
  cityForZone,
  formatUtcOffset,
  getCities,
  isAbbreviation,
  isValidZone,
  localToInstant,
  offsetMin,
  searchCities,
  searchZones,
  wallOf,
  zoneAbbr,
  zonePlaceName,
} from "./zones";

describe("IANA zone engine", () => {
  it("validates every curated city zone and maps legacy V8 zone names", () => {
    const cities = getCities();
    expect(cities.length).toBeGreaterThan(100);
    for (const c of cities) {
      expect(isValidZone(c.zone)).toBe(true);
      expect(Math.abs(c.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(c.lon)).toBeLessThanOrEqual(180);
    }
    expect(cityById("london-gb")?.name).toBe("London");
    expect(searchCities("bombay")[0]?.id).toBe("mumbai-in");
    expect(searchCities("UTC")).toEqual([]);
    expect(isAbbreviation("UTC", { includeUtc: true })).toBe(true);
    expect(searchCities("ist")[0]?.id).toBe("istanbul-tr");
    expect(canonicalZone("Asia/Calcutta")).toBe("Asia/Kolkata");
    expect(canonicalZone("Asia/Katmandu")).toBe("Asia/Kathmandu");
    expect(canonicalZone("Europe/Kiev")).toBe("Europe/Kyiv");
    expect(canonicalZone("Etc/UTC")).toBe("UTC");
  });

  it("rejects ambiguous abbreviations while accepting UTC and real city prefixes", () => {
    expect(isAbbreviation("IST")).toBe(true);
    expect(isAbbreviation("CST")).toBe(true);
    expect(isAbbreviation("EST")).toBe(true);
    expect(isAbbreviation("BST")).toBe(true);
    expect(isAbbreviation("bst")).toBe(true);
    expect(isAbbreviation("pst")).toBe(true);
    expect(isAbbreviation("UTC")).toBe(false);
    expect(isAbbreviation("ist")).toBe(false); // Prefix of Istanbul
    expect(searchZones("IST")).toEqual([]);
    expect(searchZones("bst")).toEqual([]);
    expect(searchZones("ist").some((o) => o.zone === "Europe/Istanbul")).toBe(true);
    expect(searchZones("UTC")[0]?.zone).toBe("UTC");
  });

  it("searches cities, countries, akas, and raw IANA zones", () => {
    expect(searchZones("London")[0]?.zone).toBe("Europe/London");
    expect(searchZones("Mumbai")[0]?.zone).toBe("Asia/Kolkata");
    expect(searchZones("Sydney")[0]?.zone).toBe("Australia/Sydney");
    expect(searchZones("America/Denver").some((o) => o.zone === "America/Denver")).toBe(true);
    expect(cityForZone("Europe/London")?.name).toBe("London");
    expect(zonePlaceName("Europe/London")).toBe("London");
    expect(zonePlaceName("UTC")).toBe("UTC");
  });

  it("converts wall-clock times accurately across winter and summer DST", () => {
    const winterMs = localToInstant("Europe/London", 2026, 12, 25, 9, 0, 0);
    expect(winterMs).toBe(Date.UTC(2026, 11, 25, 9, 0, 0));
    expect(offsetMin("Europe/London", winterMs)).toBe(0);
    expect(formatUtcOffset(0)).toBe("UTC+0");
    expect(zoneAbbr("Europe/London", winterMs, "GB")).toBe("GMT");

    const summerMs = localToInstant("Europe/London", 2027, 7, 1, 9, 0, 0);
    expect(summerMs).toBe(Date.UTC(2027, 6, 1, 8, 0, 0));
    expect(offsetMin("Europe/London", summerMs)).toBe(60);
    expect(formatUtcOffset(60)).toBe("UTC+1");
    expect(formatUtcOffset(-330)).toBe("UTC−5:30");

    const sydneyWall = wallOf("Australia/Sydney", winterMs);
    expect(sydneyWall).toMatchObject({ year: 2026, month: 12, day: 25, hour: 20, minute: 0 });
  });
});
