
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

export function createListingRouter(
  snapshots: readonly ListingSnapshot[]
): Router {
  const router = Router();

  // GET /price-changes
  router.get("/price-changes", (req, res) => {
    const validation = validatePriceChangesQuery(req.query);

    if (!validation.success) {
      res.status(400).json({
        error: validation.error
      });

      return;
    }

    const { since, page, pageSize } = validation.data;

    const changes = getPriceChanges(snapshots, since);

    const result = paginate(changes, page, pageSize);

    res.status(200).json(result);
  });

  // GET /listings/:id/history
  router.get("/listings/:id/history", (req, res) => {
    const { id } = req.params;

    if (!isValidListingId(id)) {
      res.status(400).json({
        error: "Listing ID must follow the format L001"
      });

      return;
    }

    const history = getListingHistory(snapshots, id);

    if (history.length === 0) {
      res.status(404).json({
        error: `Listing ${id} not found`
      });

      return;
    }

    const result: ListingHistoryResponse = {
      listing_id: id,
      address: history[history.length - 1].address,
      history
    };

    res.status(200).json(result);
  });

  return router;
}
