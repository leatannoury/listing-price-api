//service: business logic for listing price and history
//calculate price changes, get listing history, 



import type { ListingSnapshot, PriceChange } from "../types";

// Group snapshots by listing ID and sort each group by date.
function groupListings(
  snapshots: readonly ListingSnapshot[]
): Map<string, ListingSnapshot[]> { //receives an array of ListingSnapshot objects and returns a Map where each key is a listing ID and the value is an array of ListingSnapshot objects sorted by snapshot_date.
  const groups = new Map<string, ListingSnapshot[]>();//create a new Map to hold the grouped listings

  for (const snapshot of snapshots) {//loop through each snapshot in the snapshots array
    const history = groups.get(snapshot.listing_id);//check if the listing ID already exists in the Map

    if (history) {
      history.push(snapshot);//if yes we append the snapshot to the existing array 
    } else {
      groups.set(snapshot.listing_id, [snapshot]);
    } //else create new map entry containing the snapshot. 
  }

  //after grouping arrange each listing's snapshots in chronological order based on snapshot_date
  for (const history of groups.values()) {
    history.sort((a, b) =>
      a.snapshot_date.localeCompare(b.snapshot_date)
    );
  }

  return groups;
}

// Calculate the percentage difference between two prices.
//formula: ((newPrice - oldPrice) / oldPrice) * 100
export function calculatePercentageChange(
  oldPrice: number,
  newPrice: number
): number {
  const change = ((newPrice - oldPrice) / oldPrice) * 100;

  return Number(change.toFixed(2));//round to 2 decimal places
}

// Return the most recent qualifying price change per listing.
export function getPriceChanges(
  snapshots: readonly ListingSnapshot[],
  since: string
): PriceChange[] { //receives an array of ListingSnapshot objects and a date string provided by user
  const groups = groupListings(snapshots);//group snapshots  using helper function
  const changes: PriceChange[] = [];//create output array

  for (const history of groups.values()) {
    let latestChange: PriceChange | undefined;
    //At the beginning, we don't have a price change for the property.
    //so the variable is initially undefined.
    // Every time we discover a qualifying price change, we replace this value.

    for (let i = 1; i < history.length; i++) { //start loop from 1 because we need to compare the current snapshot with the previous one to detect price changes
      const previous = history[i - 1];
      const current = history[i];

      if (current.snapshot_date < since) {
        continue;
      } //If the current snapshot occurred before the requested date,  skip

      if (current.price === previous.price) {
        continue;
      } //ignore unchanged prices

      //build the change object
      latestChange = {
        listing_id: current.listing_id,
        address: current.address,
        old_price: previous.price,
        new_price: current.price,
        percentage_change: calculatePercentageChange(
          previous.price,
          current.price
        ), //calculate percentage from helper function
        change_date: current.snapshot_date
      };
    }

    if (latestChange) {
      changes.push(latestChange);
    }//append the final qualifying change for this listing to the output array.
  }

  // Newest changes first
  return changes.sort((a, b) => {
    const dateComparison =
      b.change_date.localeCompare(a.change_date);

    if (dateComparison !== 0) {
      return dateComparison;
    }

    return a.listing_id.localeCompare(b.listing_id);
  });
}

// Return the history of one listing.
export function getListingHistory(
  snapshots: readonly ListingSnapshot[],
  listingId: string
): ListingSnapshot[] {
  return snapshots
    .filter((snapshot) => snapshot.listing_id === listingId) //keep snapshots belonging to the specified listing ID
    .sort((a, b) =>
      a.snapshot_date.localeCompare(b.snapshot_date) //sort the filtered array chronologically
    );
}
