//application configuration
//define middleware, endpoints, and export app to use in other files


import express from "express";

import type { ErrorRequestHandler } from "express";

import { loadListings } from "./utils/csvReader";

import { createListingRouter } from "./routes/listings";

const app = express();

app.use(express.json());

// Load and validate the dataset at startup.
const listings = loadListings();

console.log(`Loaded ${listings.length} listing snapshots`);

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json({
    message: "Listing Price API is running"
  });
});

// Health-check endpoint
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok"
  });
});

// Register listing routes.
app.use(createListingRouter(listings));


// Return a JSON error for unknown routes.
app.use((_req, res) => {
  res.status(404).json({
    error: "Endpoint not found"
  });
});


// Handle unexpected request-processing errors.
const errorHandler: ErrorRequestHandler = (
  err,
  _req,
  res,
  next
) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const status = err.status ?? err.statusCode;

  if (status === 400 || err instanceof URIError) {
    res.status(400).json({
      error: "Invalid request"
    });
    return;
  }

  console.error(err);

  res.status(500).json({
    error: "Internal server error"
  });
};

app.use(errorHandler);


export default app;
