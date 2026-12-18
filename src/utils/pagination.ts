//split results into pages

import type { PaginatedResponse } from "../types";

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): PaginatedResponse<T> {
  const totalItems = items.length;

  const totalPages = Math.ceil(totalItems / pageSize);

  const startIndex = (page - 1) * pageSize;

  const endIndex = startIndex + pageSize;

  const data = items.slice(startIndex, endIndex);

  return {
    data,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages
    }
  };
}
