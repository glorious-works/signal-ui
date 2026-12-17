import { describe, expect, it } from "vitest";
import { parseFlexibleTime } from "./pickers";

describe("parseFlexibleTime", () => {
  it("parses colon, dot, space, and compact 24-hour inputs", () => {
    expect(parseFlexibleTime("09:05")).toEqual([9, 5]);
    expect(parseFlexibleTime("9:05")).toEqual([9, 5]);
    expect(parseFlexibleTime("19.37")).toEqual([19, 37]);
    expect(parseFlexibleTime("19 37")).toEqual([19, 37]);
    expect(parseFlexibleTime("2359")).toEqual([23, 59]);
    expect(parseFlexibleTime("0000")).toEqual([0, 0]);
  });

  it("rejects out-of-range or malformed times", () => {
    expect(parseFlexibleTime("24:00")).toBeNull();
    expect(parseFlexibleTime("12:60")).toBeNull();
    expect(parseFlexibleTime("abc")).toBeNull();
    expect(parseFlexibleTime("")).toBeNull();
  });
});
