
# Listing Price API

REST API built with Node.js, TypeScript, and Express for tracking real estate listing price changes and historical listing snapshots.

The API reads a CSV dataset and provides endpoints for retrieving paginated price changes and the complete price and status history of individual listings.

## Features

- CSV data source containing 80 snapshots across 20 fictional property listings.
- Detection of property price increases and decreases.
- Percentage change calculations rounded to two decimal places.
- Date-based filtering of price changes.
- Pagination.
- Listing history.
- Data validation.
- JSON error responses.
- Automated unit tests using Vitest.

## Technology Stack

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| TypeScript | Static typing and type safety |
| Express | REST API framework |
| csv-parse | CSV parsing |
| Vitest | Automated unit testing |
| tsx | TypeScript development execution |
| npm | Dependency management |
| Git and GitHub | Version control |

## Getting Started

### Prerequisites

- Node.js 22.12 or later within the 22.x release line
- npm
- Git

The project was developed using Node.js 22.17.0.

### Installation

Clone the repository:

```bash
git clone https://github.com/leatannoury/listing-price-api.git
cd listing-price-api
```

Install the project dependencies:

```bash
npm ci
```

### Run in Development Mode

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:3000
```

### Build and Run the Application

Compile the TypeScript source code:

```bash
npm run build
```

Start the compiled JavaScript application:

```bash
npm start
```

The server loads and validates the CSV dataset during startup.

## Available Scripts

| Command | Description |
|---------|-------------|
| npm run dev | Start the development server |
| npm run build | Compile TypeScript into JavaScript |
| npm start | Run the compiled application |
| npm test | Execute the automated unit tests |

## API Documentation

Base URL:

```text
http://localhost:3000
```

All successful responses and application error responses are returned in JSON format.

### 1. Get Price Changes

```http
GET /price-changes
```

Returns listings whose prices changed on or after the specified date.

Each result contains the previous price, updated price, percentage change, and the snapshot date on which the change was detected.

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| since | string | Yes | None | Valid date in YYYY-MM-DD format |
| page | integer | No | 1 | Positive page number |
| pageSize | integer | No | 20 | Number of results per page, between 1 and 100 |

#### Example Request

```http
GET /price-changes?since=2026-12-05&page=1&pageSize=2
```

#### Example Response — 200 OK

```json
{
  "data": [
    {
      "listing_id": "L004",
      "address": "404 Sunset Ridge Court",
      "old_price": 510000,
      "new_price": 495000,
      "percentage_change": -2.94,
      "change_date": "2026-12-15"
    },
    {
      "listing_id": "L012",
      "address": "312 Amber Hill Lane",
      "old_price": 530000,
      "new_price": 540000,
      "percentage_change": 1.89,
      "change_date": "2026-12-15"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 2,
    "totalItems": 15,
    "totalPages": 8
  }
}
```

#### Price Change Behavior

The percentage change is calculated using:

```text
((new_price - old_price) / old_price) * 100
```

Negative values represent price decreases, while positive values represent price increases.

#### Empty Results

If no listings match the requested date, the API returns HTTP 200 with an empty data array.

#### Invalid Input — 400 Bad Request

Example:

```http
GET /price-changes?since=hello
```

Response:

```json
{
  "error": "since must be a valid date in YYYY-MM-DD format"
}
```

Example:

```http
GET /price-changes?since=2026-12-05&page=-1
```

Response:

```json
{
  "error": "page must be a positive integer"
}
```

Example:

```http
GET /price-changes?since=2026-12-05&pageSize=101
```

Response:

```json
{
  "error": "pageSize must be an integer between 1 and 100"
}
```

### 2. Get Listing History

```http
GET /listings/:id/history
```

Returns the complete price and status history of a specified listing, ordered chronologically from oldest to newest.

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Listing identifier, such as L001 |

#### Example Request

```http
GET /listings/L001/history
```

#### Example Response — 200 OK

```json
{
  "listing_id": "L001",
  "address": "101 Maple Grove Lane",
  "history": [
    {
      "listing_id": "L001",
      "address": "101 Maple Grove Lane",
      "status": "active",
      "price": 400000,
      "snapshot_date": "2026-12-01"
    },
    {
      "listing_id": "L001",
      "address": "101 Maple Grove Lane",
      "status": "active",
      "price": 380000,
      "snapshot_date": "2026-12-05"
    },
    {
      "listing_id": "L001",
      "address": "101 Maple Grove Lane",
      "status": "pending",
      "price": 360000,
      "snapshot_date": "2026-12-10"
    },
    {
      "listing_id": "L001",
      "address": "101 Maple Grove Lane",
      "status": "sold",
      "price": 360000,
      "snapshot_date": "2026-12-15"
    }
  ]
}
```


#### Invalid Listing ID — 400 Bad Request

```http
GET /listings/hello/history
```

Response:

```json
{
  "error": "Listing ID must follow the format L001"
}
```

#### Listing Not Found — 404 Not Found

```http
GET /listings/L999/history
```

Response:

```json
{
  "error": "Listing L999 not found"
}
```

### 3. Health Check

```http
GET /health
```

Response:

```json
{
  "status": "ok"
}
```

This endpoint provides a basic check that the server is running and responding.

### 4. Root Endpoint

```http
GET /
```

Response:

```json
{
  "message": "Listing Price API is running"
}
```

## CSV Dataset

The dataset is located at:

```text
data/listings.csv
```

It contains 80 fictional listing snapshots representing 20 unique properties, with four snapshots per property.

### CSV Columns

| Column | Description |
|--------|-------------|
| listing_id | Unique property listing identifier |
| address | Property address |
| status | Listing status |
| price | Listing price |
| snapshot_date | Snapshot date in YYYY-MM-DD format |

### Example Data

```csv
listing_id,address,status,price,snapshot_date
L001,101 Maple Grove Lane,active,400000,2026-12-01
L001,101 Maple Grove Lane,active,380000,2026-12-05
L001,101 Maple Grove Lane,pending,360000,2026-12-10
L001,101 Maple Grove Lane,sold,360000,2026-12-15
```

Supported listing statuses:

- active
- pending
- sold
- withdrawn


## Project Structure

```text
listing-price-api/
├── data/
│   └── listings.csv
├── src/
│   ├── routes/
│   │   └── listings.ts
│   ├── services/
│   │   └── listingService.ts
│   ├── utils/
│   │   ├── csvReader.ts
│   │   ├── dateUtils.ts
│   │   ├── pagination.ts
│   │   └── validation.ts
│   ├── app.ts
│   ├── server.ts
│   └── types.ts
├── tests/
│   ├── dateUtils.test.ts
│   ├── listingHistory.test.ts
│   ├── pagination.test.ts
│   ├── priceChanges.test.ts
│   └── validation.test.ts
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Architecture

The application separates HTTP request handling, business logic, data loading, and validation into independent components.

- `server.ts` starts the HTTP server.
- `app.ts` configures Express, registers routes, and handles errors.
- `routes/listings.ts` handles incoming API requests and responses.
- `services/listingService.ts` contains the price-change and listing history logic.
- `utils/csvReader.ts` reads, parses, and validates the CSV dataset.
- `utils/dateUtils.ts` validates date formats and calendar dates.
- `utils/pagination.ts` provides reusable generic pagination.
- `utils/validation.ts` validates API query and route parameters.
- `types.ts` defines the application's TypeScript data models.
- `tests/` contains independent automated unit tests.

The CSV dataset is loaded into memory during application startup and passed to the listing router.

## Validation and Error Handling

The API validates:

- Missing or incorrectly formatted dates.
- Nonexistent calendar dates.
- Negative, zero, decimal, or nonnumeric page numbers.
- Page sizes outside the range of 1 to 100.
- Malformed listing IDs.
- Requests for nonexistent listings.


### HTTP Status Codes

| Status Code | Meaning |
|-------------|---------|
| 200 | Request successfully processed |
| 400 | Invalid client input |
| 404 | Listing or endpoint not found |
| 500 | Unexpected internal server error |


## Testing

The project uses Vitest for automated unit testing.

Run the complete test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

The test suite covers:

- Percentage change calculations and rounding.
- Price increases and decreases.
- Unchanged prices and status-only changes.
- Inclusive date filtering.
- Multiple price changes for one listing.
- Price reversals.
- Unsorted historical snapshots.
- Empty datasets and missing listings.
- Deterministic result ordering.
- Listing history retrieval.
- Invalid input and calendar-date validation.
- Pagination boundaries and metadata.
- Prevention of unintended input array modification.

The unit tests use independent fictional test data rather than relying on the main CSV dataset.

## Design Decisions and Assumptions

### TypeScript and Express

TypeScript was selected to provide static type checking and clearer data models. Express provides a lightweight framework suitable for a small REST API without unnecessary complexity.

### CSV-Based Storage

CSV dataset. The dataset is loaded synchronously once during application startup to avoid repeated file operations on each request.

### Pagination

A maximum page size of 100 is enforced to prevent unnecessarily large responses.

## Known Limitations

- The dataset is static and stored in memory.
- CSV changes require reloading the application.
- small dataset.

## Future Improvements

Given more time, I would prioritize:

1. Database-backed storage, such as PostgreSQL, for larger datasets.
2. Allow users to filter listings by active, pending, sold or withdrawn status.
3. Retrieve properties that transitioned to sold after a specified date.
4. Identify active properties that have not been updated for a specified number of days.
5. Group listings into price brackets, such as under $300,000 or $300,000–$500,000.

