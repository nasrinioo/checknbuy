/**
 * CheckNBuy — Product Details Service
 * Port: 3001
 * GET /products — list products (in-memory)
 */
const express = require("express");
const cors = require("cors");

const PORT = 3001;
const app = express();

app.use(cors());

const products = [
  { id: 1, name: "iPhone 15" },
  { id: 2, name: "Samsung S24" },
];

app.get("/products", (_req, res) => {
  res.json(products);
});

app.listen(PORT, () => {
  console.log(`[product-service] http://localhost:${PORT}`);
  console.log(`[product-service] GET /products`);
});
