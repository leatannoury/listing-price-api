//validate query parameters 

import { isValidDate } from "./dateUtils";

//structure of a validtated query
export interface PriceChangesQuery {
  since: string;
  page: number;
  pageSize: number;
}

type ValidationResult =
  | { success: true; data: PriceChangesQuery }
  | { success: false; error: string };


function parsePositiveInteger(
  value: unknown
): number | undefined {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    /[^0-9]/.test(value) //check that input is string, not empty.
  ) {
    return undefined;
  }

  const number = Number(value); //convert string to number

  if (!Number.isSafeInteger(number) || number < 1) {
    return undefined;
  } //check that number is a safe integer and greater than 0

  return number;
}


// Validate the query parameters for the price changes endpoint.
export function validatePriceChangesQuery(
  query: Record<string, unknown>
): ValidationResult {
  const { since, page, pageSize } = query;

  if (typeof since !== "string" || !isValidDate(since)) {
    return {
      success: false,
      error: "since must be a valid date in YYYY-MM-DD format"
    };
  }

  const parsedPage = parsePositiveInteger(
    page === undefined ? "1" : page
  );

  if (parsedPage === undefined) {
    return {
      success: false,
      error: "page must be a positive integer"
    };
  }

  const parsedPageSize = parsePositiveInteger(
    pageSize === undefined ? "20" : pageSize
  );

  if (
    parsedPageSize === undefined ||
    parsedPageSize > 100
  ) {
    return {
      success: false,
      error: "pageSize must be an integer between 1 and 100"
    };
  }

  return {
    success: true,
    data: {
      since,
      page: parsedPage,
      pageSize: parsedPageSize
    }
  };
}


// Validate that a listing ID is in the correct format.
//starts with L and contains 3 digits
export function isValidListingId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length === 4 &&
    /^L\d{3}$/.test(value)
  );
}
