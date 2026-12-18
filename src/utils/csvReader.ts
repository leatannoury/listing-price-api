//reusable helper functions

//read and validate csv file
//convert csv to typescript objects

//It locates the CSV, reads it, parses its contents, validates every record and returns a structured array of listing snapshots.
//runs during application startup rather than every time a client sends a request.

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
} //if the value is one of the valid statuses, return true, otherwise false


//function that loads csv file and returns an array of ListingSnapshot objects
export function loadListings(): ListingSnapshot[] {
  const filePath = path.resolve(
    __dirname,
    "../../data/listings.csv"
  );

  //read the file content as text
  const fileContent = readFileSync(filePath, "utf-8");

  //parse the csv content
  const records = parse(fileContent, {
    columns: true,//treat the first row as column headers
    skip_empty_lines: true,
    trim: true,
    bom: true
  }) as Record<string, string>[];

  const seenSnapshots = new Set<string>();

  //when .map finishes all rows, loadlistings() return array of 80 snapshots
  return records.map((record, index) => {//.map process every record and produces an array
    const rowNumber = index + 1;
    const price = Number(record.price);//convert price to number numeric value

    //check if listin id or address is missing or empty 
    if (!record.listing_id || !record.address) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: missing listing ID or address`
      );
    }

    //validate the price is number and greater than 0
    if (
      !record.price ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: price must be a positive number`
      );
    }

    //validate status 
    if (!isValidStatus(record.status)) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: invalid listing status`
      );
    }

    //validate date
    if (!isValidDate(record.snapshot_date)) {
      throw new Error(
        `Invalid snapshot ${rowNumber}: invalid snapshot date`
      );
    }

    //detect duplicate snapshots based on listing_id and snapshot_date
    const snapshotKey =
      `${record.listing_id}:${record.snapshot_date}`;

      //check if the snapshotKey already exists in the seenSnapshots set
    if (seenSnapshots.has(snapshotKey)) {
      throw new Error(
        `Duplicate snapshot: ${snapshotKey}`
      ); //if yes raise error
    }

    seenSnapshots.add(snapshotKey); //else add the snapshotKey to the seenSnapshots set

    //return validated object
    return {
      listing_id: record.listing_id,
      address: record.address,
      status: record.status,
      price: price,
      snapshot_date: record.snapshot_date
    };
  });
}
