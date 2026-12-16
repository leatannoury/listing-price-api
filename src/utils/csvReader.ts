//reusable helper functions


import { readFileSync } from "node:fs"; //read content of file
import path from "node:path"; //construct file paths correctly
import { parse } from "csv-parse/sync"; //convert csv to javascript obj

import type { ListingSnapshot, ListingStatus } from "../types";
import { isValidDate } from "./dateUtils";

const VALID_STATUSES: ListingStatus[] = [ //array of 4 valid statuses
  "active",
  "pending",
  "sold",
  "withdrawn"
];

function isValidStatus(value: string): value is ListingStatus {
  return VALID_STATUSES.some((status) => status === value);
}

//function that loads csv file and returns an array of ListingSnapshot objects
export function loadListings(): ListingSnapshot[] {
  const filePath = path.resolve(
    __dirname,
    "../../data/listings.csv"
  );

  const fileContent = readFileSync(filePath, "utf-8");

  const records = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true
  }) as Record<string, string>[];

  const seenSnapshots = new Set<string>();

  return records.map((record, index) => {
    const rowNumber = index + 1;
    const price = Number(record.price);

    if (!record.listing_id || !record.address) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: missing listing ID or address`
      );
    }

    if (
      !record.price ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: price must be a positive number`
      );
    }

    if (!isValidStatus(record.status)) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: invalid listing status`
      );
    }

    if (!isValidDate(record.snapshot_date)) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: invalid snapshot date`
      );
    }

    const snapshotKey =
      `${record.listing_id}:${record.snapshot_date}`;

    if (seenSnapshots.has(snapshotKey)) {
      throw new Error(
        `Duplicate snapshot: ${snapshotKey}`
      );
    }

    seenSnapshots.add(snapshotKey);

    return {
      listing_id: record.listing_id,
      address: record.address,
      status: record.status,
      price: price,
      snapshot_date: record.snapshot_date
    };
  });
}
