
//union type
//a value can be one of these
export type ListingStatus =
  | "active"
  | "pending"
  | "sold"
  | "withdrawn";

export interface ListingSnapshot {
  listing_id: string; //IDs are text values such as "L001"
  address: string;
  status: ListingStatus; //Must match one of our four defined statuses
  price: number;
  snapshot_date: string; //date in YYYY-MM-DD format
}
