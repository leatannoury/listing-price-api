
import type { ListingSnapshot, PriceChange } from "../types";

// Group snapshots by listing ID and sort each group by date.
function groupListings(
  snapshots: readonly ListingSnapshot[]
): Map<string, ListingSnapshot[]> {
  const groups = new Map<string, ListingSnapshot[]>();

  for (const snapshot of snapshots) {
    const history = groups.get(snapshot.listing_id);

    if (history) {
      history.push(snapshot);
    } else {
      groups.set(snapshot.listing_id, [snapshot]);
    }
  }

  for (const history of groups.values()) {
    history.sort((a, b) =>
      a.snapshot_date.localeCompare(b.snapshot_date)
    );
  }

  return groups;
}

// Calculate the percentage difference between two prices.
export function calculatePercentageChange(
  oldPrice: number,
  newPrice: number
): number {
  const change = ((newPrice - oldPrice) / oldPrice) * 100;

  return Number(change.toFixed(2));
}

// Return the most recent qualifying price change per listing.
export function getPriceChanges(
  snapshots: readonly ListingSnapshot[],
  since: string
): PriceChange[] {
  const groups = groupListings(snapshots);
  const changes: PriceChange[] = [];

  for (const history of groups.values()) {
    let latestChange: PriceChange | undefined;

    for (let i = 1; i < history.length; i++) {
      const previous = history[i - 1];
      const current = history[i];

      if (current.snapshot_date < since) {
        continue;
      }

      if (current.price === previous.price) {
        continue;
      }

      latestChange = {
        listing_id: current.listing_id,
        address: current.address,
        old_price: previous.price,
        new_price: current.price,
        percentage_change: calculatePercentageChange(
          previous.price,
          current.price
        ),
        change_date: current.snapshot_date
      };
    }

    if (latestChange) {
      changes.push(latestChange);
    }
  }

  // Newest changes first, then listing ID for ties.
  return changes.sort((a, b) => {
    const dateComparison =
      b.change_date.localeCompare(a.change_date);

    if (dateComparison !== 0) {
      return dateComparison;
    }

    return a.listing_id.localeCompare(b.listing_id);
  });
}

// Return the full chronological history of one listing.
export function getListingHistory(
  snapshots: readonly ListingSnapshot[],
  listingId: string
): ListingSnapshot[] {
  return snapshots
    .filter((snapshot) => snapshot.listing_id === listingId)
    .sort((a, b) =>
      a.snapshot_date.localeCompare(b.snapshot_date)
    );
}
