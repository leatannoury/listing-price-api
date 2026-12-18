//routes: api endpoint definitions
//connects business logic to HTTP APIS

import { Router } from "express";

import type {
  ListingSnapshot,
  ListingHistoryResponse
} from "../types";

import {
  getPriceChanges,
  getListingHistory
} from "../services/listingService";

import { paginate } from "../utils/pagination";

import {
  validatePriceChangesQuery,
  isValidListingId
} from "../utils/validation";

//create router
export function createListingRouter(
  snapshots: readonly ListingSnapshot[]
): Router {
  const router = Router();

  // GET /price-changes
  router.get("/price-changes", (req, res) => {
    const validation = validatePriceChangesQuery(req.query);//extract and validate query
    //the validation function checks values of since, page, and pagesize, and converts the nbs.

    if (!validation.success) {
      res.status(400).json({
        error: validation.error
      }); //handle invalid input

      return;
    }

    const { since, page, pageSize } = validation.data;//retreive valid values

    const changes = getPriceChanges(snapshots, since);//call the service it processes all snapshots

    const result = paginate(changes, page, pageSize);//paginate the results

    res.status(200).json(result);//send the result
  });

  // GET /listings/:id/history
  router.get("/listings/:id/history", (req, res) => {
    const { id } = req.params;

    if (!isValidListingId(id)) { //validate listing id
      res.status(400).json({
        error: "Listing ID must follow the format L001"
      });

      return;
    }

    const history = getListingHistory(snapshots, id);//retreive history

    if (history.length === 0) {
      res.status(404).json({
        error: `Listing ${id} not found`
      });

      return;
    }

    //create response
    const result: ListingHistoryResponse = {
      listing_id: id,
      address: history[history.length - 1].address,
      history
    };

    res.status(200).json(result);
  });

  return router;
}
