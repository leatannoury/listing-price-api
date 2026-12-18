// Selecting the correct page of results and calculating pagination metadata.

import { describe, it, expect } from "vitest";

import { paginate } from "../src/utils/pagination";

describe("paginate", () => {
  const items = [1, 2, 3, 4, 5, 6, 7];

  it("returns the first page correctly", () => {
    expect(paginate(items, 1, 3)).toEqual({
      data: [1, 2, 3],
      pagination: {
        page: 1,
        pageSize: 3,
        totalItems: 7,
        totalPages: 3
      }
    });
  });

  it("returns the second page correctly", () => {
    expect(
      paginate(items, 2, 3).data
    ).toEqual([4, 5, 6]);
  });

  it("returns the remaining items on the final page", () => {
    expect(
      paginate(items, 3, 3).data
    ).toEqual([7]);
  });

  it("returns an empty array for a page beyond the results", () => {
    expect(paginate(items, 4, 3)).toEqual({
      data: [],
      pagination: {
        page: 4,
        pageSize: 3,
        totalItems: 7,
        totalPages: 3
      }
    });
  });

  it("handles an empty dataset", () => {
    expect(paginate([], 1, 20)).toEqual({
      data: [],
      pagination: {
        page: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 0
      }
    });
  });

  it("returns all items when pageSize exceeds the dataset", () => {
    const result = paginate(items, 1, 20);

    expect(result.data).toEqual(items);
    expect(result.pagination.totalPages).toBe(1);
  });

  it("calculates total pages for an exact division", () => {
    const result = paginate([1, 2, 3, 4], 1, 2);

    expect(result.pagination.totalPages).toBe(2);
  });

  it("does not modify the original array", () => {
    const original = [...items];

    paginate(items, 2, 3);

    expect(items).toEqual(original);
  });

  it("works with different data types", () => {
    const result = paginate(
      ["L001", "L002", "L003"],
      1,
      2
    );

    expect(result.data).toEqual(["L001", "L002"]);
  });
});
