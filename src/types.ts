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


export interface PriceChange {
  listing_id: string;
  address: string;
  old_price: number;
  new_price: number;
  percentage_change: number;
  change_date: string;
}



export interface PaginationMetadata {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMetadata;
}


export interface ListingHistoryResponse {
  listing_id: string;
  address: string;
  history: ListingSnapshot[];
}
