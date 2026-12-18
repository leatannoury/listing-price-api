//check Returning the correct property's full price and status history in chronological order.

import { describe, it, expect } from "vitest";

import { getListingHistory } from "../src/services/listingService";

import type { ListingSnapshot } from "../src/types";

const snapshots: ListingSnapshot[] = [
  {
    listing_id: "L001",
    address: "100 Test Street",
    status: "sold",
    price: 380000,
    snapshot_date: "2026-12-15"
  },
  {
    listing_id: "L002",
    address: "200 Test Street",
    status: "active",
    price: 500000,
    snapshot_date: "2026-12-01"
  },
  {
    listing_id: "L001",
    address: "100 Test Street",
    status: "active",
    price: 400000,
    snapshot_date: "2026-12-01"
  },
  {
    listing_id: "L001",
    address: "100 Test Street",
    status: "pending",
    price: 380000,
    snapshot_date: "2026-12-10"
  }
];

describe("getListingHistory", () => {
  it("returns only snapshots for the requested listing", () => {
    const result = getListingHistory(
      snapshots,
      "L001"
    );

    expect(result).toHaveLength(3);

    expect(
      result.every(
        (snapshot) => snapshot.listing_id === "L001"
      )
    ).toBe(true);
  });

  it("returns snapshots in chronological order", () => {
    const result = getListingHistory(
      snapshots,
      "L001"
    );

    expect(
      result.map((snapshot) => snapshot.snapshot_date)
    ).toEqual([
      "2026-12-01",
      "2026-12-10",
      "2026-12-15"
    ]);
  });

  it("preserves the full price history", () => {
    const result = getListingHistory(
      snapshots,
      "L001"
    );

    expect(
      result.map((snapshot) => snapshot.price)
    ).toEqual([400000, 380000, 380000]);
  });

  it("preserves status changes without price changes", () => {
    const result = getListingHistory(
      snapshots,
      "L001"
    );

    expect(
      result.map((snapshot) => snapshot.status)
    ).toEqual(["active", "pending", "sold"]);
  });

  it("returns an empty array for a missing listing", () => {
    expect(
      getListingHistory(snapshots, "L999")
    ).toEqual([]);
  });

  it("returns an empty array for an empty dataset", () => {
    expect(
      getListingHistory([], "L001")
    ).toEqual([]);
  });

  it("handles a listing with one snapshot", () => {
    expect(
      getListingHistory(snapshots, "L002")
    ).toHaveLength(1);
  });

  it("does not modify the original dataset", () => {
    const original = snapshots.map(
      (snapshot) => ({ ...snapshot })
    );

    getListingHistory(snapshots, "L001");

    expect(snapshots).toEqual(original);
  });
});
