// Checking date formats, nonexistent dates and leap years.

import { describe, it, expect } from "vitest";

import { isValidDate } from "../src/utils/dateUtils";

describe("isValidDate", () => {
  it.each([
    "2026-12-05",
    "2026-01-01",
    "2026-12-31",
    "2028-02-29",
    "2000-02-29"
  ])("accepts valid date: %s", (date) => {
    expect(isValidDate(date)).toBe(true);
  });

  it.each([
    "",
    "hello",
    "05-12-2026",
    "2026/12/05",
    "2026-2-5",
    "2026-02-30",
    "2026-02-29",
    "2026-04-31",
    "2026-13-01",
    "2026-00-01",
    "2026-12-00",
    "1900-02-29",
    "2026-12-05 ",
    "2026-12-05\n",
    "2026-12-05T00:00:00Z"
  ])("rejects invalid date: %s", (date) => {
    expect(isValidDate(date)).toBe(false);
  });

  it("rejects non-string values", () => {
    expect(isValidDate(undefined)).toBe(false);
    expect(isValidDate(null)).toBe(false);
    expect(isValidDate(20261205)).toBe(false);
    expect(isValidDate({})).toBe(false);
    expect(isValidDate([])).toBe(false);
  });
});
