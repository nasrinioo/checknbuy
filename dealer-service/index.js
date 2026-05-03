/**
 * CheckNBuy — Dealer Pricing Service
 * Port: 3002
 * GET /pricing?productId=<id> — dealer offers for a product (in-memory)
 */
const express = require("express");
const cors = require("cors");

const PORT = 3002;
const app = express();

app.use(cors());

/** @type {Record<string, { dealer: string, price: number }[]>} */
const pricingByProductId = {
  1: [
    { dealer: "Dealer A", price: 1000 },
    { dealer: "Dealer B", price: 950 },
    { dealer: "Dealer C", price: 989 },
  ],
  2: [
    { dealer: "Dealer A", price: 820 },
    { dealer: "Dealer B", price: 799 },
    { dealer: "Dealer C", price: 850 },
  ],
};

app.get("/pricing", (req, res) => {
  const raw = req.query.productId;
  const productId = raw === undefined || raw === "" ? NaN : Number(raw);

  if (!Number.isInteger(productId) || productId < 1) {
    return res.status(400).json({ error: "Invalid or missing productId" });
  }

  const key = String(productId);
  const rows = pricingByProductId[key];

  if (!rows) {
    return res.status(404).json({ error: "No pricing for this product" });
  }

  res.json(rows);
});

app.listen(PORT, () => {
  console.log(`[dealer-service] http://localhost:${PORT}`);
  console.log(`[dealer-service] GET /pricing?productId=<id>`);
});
