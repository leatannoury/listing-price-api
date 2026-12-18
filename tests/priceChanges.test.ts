//verifies the price-change calculations. 
//Arrange: Prepare old price 400000 and new price 380000
// Act: Call calculatePercentageChange()
// Assert: Expect the returned value to equal -5
//Percentage calculations, multiple price changes, unchanged prices, date filtering and sorting.

import { describe, it, expect } from "vitest";

import {
  calculatePercentageChange,
  getPriceChanges
} from "../src/services/listingService";

import type { ListingSnapshot } from "../src/types";

// Helper function for creating test snapshots.
function createSnapshot(
  listingId: string,
  price: number,
  date: string,
  status: ListingSnapshot["status"] = "active"
): ListingSnapshot {
  return {
    listing_id: listingId,
    address: "100 Test Street",
    status,
    price,
    snapshot_date: date
  };
}

describe("calculatePercentageChange", () => {
  it("calculates a price decrease correctly", () => {
    expect(
      calculatePercentageChange(400000, 380000)
    ).toBe(-5);
  });

  it("calculates a price increase correctly", () => {
    expect(
      calculatePercentageChange(320000, 335000)
    ).toBe(4.69);
  });

  it("returns zero when the price is unchanged", () => {
    expect(
      calculatePercentageChange(450000, 450000)
    ).toBe(0);
  });

  it("rounds the percentage to two decimal places", () => {
    expect(
      calculatePercentageChange(380000, 360000)
    ).toBe(-5.26);
  });
});

describe("getPriceChanges", () => {
  it("detects a price decrease", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(result).toEqual([
      {
        listing_id: "L001",
        address: "100 Test Street",
        old_price: 400000,
        new_price: 380000,
        percentage_change: -5,
        change_date: "2026-12-05"
      }
    ]);
  });

  it("detects a price increase", () => {
    const snapshots = [
      createSnapshot("L001", 200000, "2026-12-01"),
      createSnapshot("L001", 220000, "2026-12-05")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(result).toHaveLength(1);
    expect(result[0].percentage_change).toBe(10);
  });

  it("ignores unchanged prices", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 400000, "2026-12-05")
    ];

    expect(
      getPriceChanges(snapshots, "2026-12-01")
    ).toEqual([]);
  });

  it("ignores status-only changes", () => {
    const snapshots = [
      createSnapshot(
        "L001", 400000, "2026-12-01", "active"
      ),
      createSnapshot(
        "L001", 400000, "2026-12-05", "pending"
      )
    ];

    expect(
      getPriceChanges(snapshots, "2026-12-01")
    ).toEqual([]);
  });

  it("includes a change occurring exactly on the since date", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-05"
    );

    expect(result).toHaveLength(1);
    expect(result[0].old_price).toBe(400000);
    expect(result[0].change_date).toBe("2026-12-05");
  });

  it("excludes changes before the since date", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05")
    ];

    expect(
      getPriceChanges(snapshots, "2026-12-06")
    ).toEqual([]);
  });

  it("returns only the latest price change per listing", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05"),
      createSnapshot("L001", 360000, "2026-12-10"),
      createSnapshot("L001", 360000, "2026-12-15")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(result).toHaveLength(1);
    expect(result[0].old_price).toBe(380000);
    expect(result[0].new_price).toBe(360000);
    expect(result[0].change_date).toBe("2026-12-10");
  });

  it("handles a return to the original price", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05"),
      createSnapshot("L001", 400000, "2026-12-10")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(result).toHaveLength(1);
    expect(result[0].old_price).toBe(380000);
    expect(result[0].new_price).toBe(400000);
  });

  it("handles snapshots supplied in the wrong order", () => {
    const snapshots = [
      createSnapshot("L001", 360000, "2026-12-10"),
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L001", 380000, "2026-12-05")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(result).toHaveLength(1);
    expect(result[0].old_price).toBe(380000);
    expect(result[0].new_price).toBe(360000);
  });

  it("does not compare prices from different listings", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01"),
      createSnapshot("L002", 250000, "2026-12-05")
    ];

    expect(
      getPriceChanges(snapshots, "2026-12-01")
    ).toEqual([]);
  });

  it("returns no changes for a single snapshot", () => {
    const snapshots = [
      createSnapshot("L001", 400000, "2026-12-01")
    ];

    expect(
      getPriceChanges(snapshots, "2026-12-01")
    ).toEqual([]);
  });

  it("returns an empty array for an empty dataset", () => {
    expect(
      getPriceChanges([], "2026-12-01")
    ).toEqual([]);
  });

  it("sorts by newest change date and listing ID", () => {
    const snapshots = [
      createSnapshot("L003", 300000, "2026-12-01"),
      createSnapshot("L003", 290000, "2026-12-05"),
      createSnapshot("L002", 400000, "2026-12-01"),
      createSnapshot("L002", 380000, "2026-12-10"),
      createSnapshot("L001", 500000, "2026-12-01"),
      createSnapshot("L001", 480000, "2026-12-10")
    ];

    const result = getPriceChanges(
      snapshots,
      "2026-12-01"
    );

    expect(
      result.map((change) => change.listing_id)
    ).toEqual(["L001", "L002", "L003"]);
  });

  it("does not modify the original snapshots", () => {
    const snapshots = [
      createSnapshot("L001", 380000, "2026-12-05"),
      createSnapshot("L001", 400000, "2026-12-01")
    ];

    const original = snapshots.map(
      (snapshot) => ({ ...snapshot })
    );

    getPriceChanges(snapshots, "2026-12-01");

    expect(snapshots).toEqual(original);
  });
});
