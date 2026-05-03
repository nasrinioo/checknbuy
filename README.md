# CheckNBuy

Course submission: a **microservices-style** product comparison app that runs **100% locally**. Two **Node.js (Express)** services return JSON; a **static HTML/JS** frontend uses **`fetch()`** against **localhost**. No cloud, no database, no Python.

## Ports (fixed)

| Component | Port | URL base |
|-----------|------|----------|
| **Frontend** (static, via `serve`) | **3000** | `http://localhost:3000` |
| **Product Service** | **3001** | `http://localhost:3001` |
| **Dealer Service** | **3002** | `http://localhost:3002` |

The frontend only calls **3001** and **3002** (see `frontend/script.js`).

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Browser — static frontend (served on port 3000)             │
│  frontend/index.html + frontend/script.js                    │
└──────────────┬─────────────────────────────┬────────────────┘
               │ GET /products                 │ GET /pricing?productId=
               ▼                               ▼
┌──────────────────────────┐    ┌──────────────────────────────┐
│  product-service         │    │  dealer-service               │
│  Express + CORS          │    │  Express + CORS               │
│  :3001                   │    │  :3002                        │
│  In-memory catalog       │    │  In-memory prices per product │
└──────────────────────────┘    └──────────────────────────────┘
```

- **Product service** exposes the catalog. The UI loads it on page load to fill the **product** dropdown.
- **Dealer service** exposes offers for a given `productId`. The UI requests it when the user picks a product.
- **Frontend** ties the flow together in the browser (dropdown → dealer list → selected price → “all dealers” table).

## Repository layout (submit this tree)

```
checknbuy/
├── README.md              ← this file
├── .gitignore
├── product-service/
│   ├── package.json
│   └── index.js
├── dealer-service/
│   ├── package.json
│   └── index.js
└── frontend/
    ├── index.html
    └── script.js
```

Do **not** commit `node_modules/` (ignored by `.gitignore`). After clone, run `npm install` in each backend folder.

## API endpoints

| Service | Port | Method | Path | Success response |
|--------|------|--------|------|-------------------|
| Product | **3001** | `GET` | `/products` | JSON array: `{ "id": number, "name": string }[]` |
| Dealer | **3002** | `GET` | `/pricing?productId=<id>` | JSON array: `{ "dealer": string, "price": number }[]` |

**Examples**

`GET http://localhost:3001/products`

```json
[
  { "id": 1, "name": "iPhone 15" },
  { "id": 2, "name": "Samsung S24" }
]
```

`GET http://localhost:3002/pricing?productId=1`

```json
[
  { "dealer": "Dealer A", "price": 1000 },
  { "dealer": "Dealer B", "price": 950 },
  { "dealer": "Dealer C", "price": 989 }
]
```

**Errors (dealer service)**

- Missing/invalid `productId` → **400** `{ "error": "..." }`
- Unknown product id → **404** `{ "error": "..." }`

**CORS**

Both services call `app.use(cors())` so browsers on `http://localhost:3000` can call the APIs without CORS blocking.

## How to run (three terminals)

From the **`checknbuy`** directory (or use full paths). Start **both APIs** before opening the UI.

### Terminal 1 — Product service

```bash
cd product-service
npm install
npm start
```

Expected: `[product-service] http://localhost:3001`

### Terminal 2 — Dealer service

```bash
cd dealer-service
npm install
npm start
```

Expected: `[dealer-service] http://localhost:3002`

### Terminal 3 — Frontend

```bash
cd frontend
npx --yes serve . -l 3000
```

Open **http://localhost:3000**.

## Expected UI behavior (rubric / screenshots)

1. **Page load** — `fetch` to **3001** `/products`; dropdown shows **iPhone 15** and **Samsung S24** (not stuck on “Loading…”).
2. **Choose product** — `fetch` to **3002** `/pricing?productId=...`; **dealer list** appears with names and prices.
3. **Click a dealer** — row highlights; **selected price** panel shows `Dealer X: $…`.
4. **Show All Dealers Prices** — enabled when pricing exists; shows a **table** of every dealer and price for the **current** product.

## Quick API checks (optional)

```bash
curl http://localhost:3001/products
curl "http://localhost:3002/pricing?productId=1"
```

## Final validation checklist (before submit)

Use this when grading or recording demos. With all three terminals running:

| # | Check | Pass criteria |
|---|--------|----------------|
| 1 | Frontend loads | `http://localhost:3000` shows CheckNBuy card (not blank page) |
| 2 | Products dropdown | Populated with at least two products after load |
| 3 | Dealers after product pick | List appears for product 1 and 2 |
| 4 | Dealer selection | Clicking a dealer updates highlighted row and price text |
| 5 | Show all dealers | Button reveals table with all rows for current product |
| 6 | Browser console | No uncaught errors when APIs are up |
| 7 | CORS | No CORS errors in console when APIs are on 3001/3002 |

If the dropdown stays empty or dealers never load, confirm **terminal 1 and 2** are running and URLs in `frontend/script.js` are `localhost:3001` and `localhost:3002`.

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Blank / failed products | Product service not on **3001** |
| No dealers | Dealer service not on **3002** |
| CORS red errors | Missing `cors` middleware (should not happen in this repo) |
| Port already in use | Another app using 3000/3001/3002 — stop it or change ports consistently |

## GitHub submission

- Push **only** the `checknbuy` folder as the assignment root **or** ensure the repo root matches the layout above.
- Do not commit `node_modules/`.

If your workspace parent folder still contains an **extra** copy of `dealer-service` or `product-service` **outside** `checknbuy/`, delete those duplicates before zipping or pushing so the structure matches this README.
