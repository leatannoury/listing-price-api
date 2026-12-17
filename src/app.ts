//application configuration
//define middleware, endpoints, and export app to use in other files



import express from "express";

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

export default app;
