// check Accepting valid inputs and rejecting invalid dates, pages, page sizes and listing IDs.
import { describe, it, expect } from "vitest";

import {
  validatePriceChangesQuery,
  isValidListingId
} from "../src/utils/validation";

describe("validatePriceChangesQuery", () => {
  it("accepts valid query parameters", () => {
    const result = validatePriceChangesQuery({
      since: "2026-12-05",
      page: "2",
      pageSize: "5"
    });

    expect(result).toEqual({
      success: true,
      data: {
        since: "2026-12-05",
        page: 2,
        pageSize: 5
      }
    });
  });

  it("uses default pagination values", () => {
    const result = validatePriceChangesQuery({
      since: "2026-12-05"
    });

    expect(result).toEqual({
      success: true,
      data: {
        since: "2026-12-05",
        page: 1,
        pageSize: 20
      }
    });
  });

  it("rejects a missing since parameter", () => {
    expect(
      validatePriceChangesQuery({})
    ).toEqual({
      success: false,
      error: "since must be a valid date in YYYY-MM-DD format"
    });
  });

  it.each([
    "",
    "hello",
    "05-12-2026",
    "2026-2-5",
    "2026-02-30",
    "2026-13-01",
    "2026-02-29"
  ])("rejects invalid date: %s", (since) => {
    expect(
      validatePriceChangesQuery({ since })
    ).toEqual({
      success: false,
      error: "since must be a valid date in YYYY-MM-DD format"
    });
  });

  it("accepts a valid leap-year date", () => {
    expect(
      validatePriceChangesQuery({
        since: "2028-02-29"
      }).success
    ).toBe(true);
  });

  it.each([
    "0",
    "-1",
    "1.5",
    "hello",
    "2abc",
    "1e3",
    "",
    " 2",
    "2\n",
    "9007199254740992"
  ])("rejects invalid page: %s", (page) => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        page
      })
    ).toEqual({
      success: false,
      error: "page must be a positive integer"
    });
  });

  it.each([
    "0",
    "-5",
    "101",
    "2.5",
    "hello",
    ""
  ])("rejects invalid pageSize: %s", (pageSize) => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        pageSize
      })
    ).toEqual({
      success: false,
      error: "pageSize must be an integer between 1 and 100"
    });
  });

  it.each(["1", "100"])(
    "accepts pageSize boundary: %s",
    (pageSize) => {
      expect(
        validatePriceChangesQuery({
          since: "2026-12-05",
          pageSize
        }).success
      ).toBe(true);
    }
  );

  it("rejects repeated since parameters", () => {
    expect(
      validatePriceChangesQuery({
        since: ["2026-12-05", "2026-12-10"]
      }).success
    ).toBe(false);
  });

  it("rejects repeated page parameters", () => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        page: ["1", "2"]
      }).success
    ).toBe(false);
  });

  it("rejects repeated pageSize parameters", () => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        pageSize: ["5", "10"]
      }).success
    ).toBe(false);
  });

  it("rejects non-string page values", () => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        page: 2
      }).success
    ).toBe(false);
  });

  it("rejects null page values", () => {
    expect(
      validatePriceChangesQuery({
        since: "2026-12-05",
        page: null
      }).success
    ).toBe(false);
  });
});

describe("isValidListingId", () => {
  it.each([
    "L001",
    "L020",
    "L999"
  ])("accepts valid ID: %s", (id) => {
    expect(isValidListingId(id)).toBe(true);
  });

  it.each([
    "",
    "hello",
    "123",
    "l001",
    "L01",
    "L0001",
    "L-01",
    "L001\n"
  ])("rejects invalid ID: %s", (id) => {
    expect(isValidListingId(id)).toBe(false);
  });

  it("rejects non-string IDs", () => {
    expect(isValidListingId(123)).toBe(false);
    expect(isValidListingId(null)).toBe(false);
    expect(isValidListingId(undefined)).toBe(false);
  });
});
