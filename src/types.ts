//define typescript data structures

//union type
//a value can be one of these
export type ListingStatus =
  | "active"
  | "pending"
  | "sold"
  | "withdrawn";


  //define the structure of a listing snapshot
export interface ListingSnapshot {
  listing_id: string; //IDs are text values such as "L001"
  address: string;
  status: ListingStatus; //Must match one of our four defined statuses
  price: number;
  snapshot_date: string; //date in YYYY-MM-DD format
}

//define the structure of a price change object
//it represents a comparison of 2 snapchots
export interface PriceChange {
  listing_id: string;
  address: string;
  old_price: number;
  new_price: number;
  percentage_change: number;
  change_date: string;
}


//info about a paginated result
export interface PaginationMetadata {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

//allows response to contain different kind of data with pagination
export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetadata;
}

//define the structure of a listing history response
export interface ListingHistoryResponse {
  listing_id: string;
  address: string;
  history: ListingSnapshot[];//array of snapshots
}
