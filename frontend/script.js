/**
 * CheckNBuy frontend — calls Product Service (3001) and Dealer Service (3002).
 */
(function () {
  const PRODUCT_API = "http://localhost:3001/products";
  const PRICING_BASE = "http://localhost:3002/pricing";

  const productSelect = document.getElementById("product-select");
  const dealersSection = document.getElementById("dealers-section");
  const dealersList = document.getElementById("dealers-list");
  const selectedPriceEl = document.getElementById("selected-price");
  const showAllBtn = document.getElementById("show-all-btn");
  const allPricesEl = document.getElementById("all-prices");
  const statusEl = document.getElementById("status");

  if (
    !productSelect ||
    !dealersSection ||
    !dealersList ||
    !selectedPriceEl ||
    !showAllBtn ||
    !allPricesEl ||
    !statusEl
  ) {
    console.error("CheckNBuy: missing required DOM elements in index.html");
    return;
  }

  /** @type {{ dealer: string, price: number }[]} */
  let currentPricing = [];
  /** @type {string | null} */
  let selectedDealer = null;

  function setStatus(msg) {
    statusEl.textContent = msg || "";
  }

  function formatMoney(n) {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);
  }

  async function loadProducts() {
    setStatus("");
    productSelect.disabled = true;
    productSelect.innerHTML = '<option value="">Loading…</option>';

    try {
      const res = await fetch(PRODUCT_API);
      if (!res.ok) throw new Error(`Products HTTP ${res.status}`);
      /** @type {{ id: number, name: string }[]} */
      const products = await res.json();

      productSelect.innerHTML = '<option value="">Choose a product</option>';
      for (const p of products) {
        const opt = document.createElement("option");
        opt.value = String(p.id);
        opt.textContent = p.name;
        productSelect.appendChild(opt);
      }
      productSelect.disabled = false;
    } catch (e) {
      console.error(e);
      productSelect.innerHTML = '<option value="">Failed to load</option>';
      setStatus(
        "Could not load products. Start Product Service on port 3001 (npm start in product-service)."
      );
    }
  }

  function resetDealersUI() {
    currentPricing = [];
    selectedDealer = null;
    dealersList.innerHTML = "";
    dealersSection.classList.add("hidden-section");
    showAllBtn.disabled = true;
    allPricesEl.classList.add("hidden");
    allPricesEl.innerHTML = "";
    selectedPriceEl.classList.add("empty");
    selectedPriceEl.textContent = "Select a dealer to see their price.";
  }

  function renderDealerList() {
    dealersList.innerHTML = "";
    for (const row of currentPricing) {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.dataset.dealer = row.dealer;

      const nameSpan = document.createElement("span");
      nameSpan.className = "dealer-name";
      nameSpan.textContent = row.dealer;

      const priceSpan = document.createElement("span");
      priceSpan.className = "dealer-price";
      priceSpan.textContent = formatMoney(row.price);

      li.appendChild(nameSpan);
      li.appendChild(priceSpan);
      li.addEventListener("click", () => selectDealer(row.dealer));
      li.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          selectDealer(row.dealer);
        }
      });
      li.tabIndex = 0;

      dealersList.appendChild(li);
    }
    updateSelectedStyles();
  }

  function updateSelectedStyles() {
    dealersList.querySelectorAll("li").forEach((li) => {
      li.classList.toggle("selected", li.dataset.dealer === selectedDealer);
    });
  }

  function selectDealer(dealer) {
    selectedDealer = dealer;
    updateSelectedStyles();
    const row = currentPricing.find((r) => r.dealer === dealer);
    if (row) {
      selectedPriceEl.classList.remove("empty");
      selectedPriceEl.textContent = `${row.dealer}: ${formatMoney(row.price)}`;
    }
  }

  function showAllPrices() {
    if (currentPricing.length === 0) return;
    allPricesEl.classList.remove("hidden");
    const rows = currentPricing
      .map(
        (r) =>
          `<tr><td>${escapeHtml(r.dealer)}</td><td>${formatMoney(
            r.price
          )}</td></tr>`
      )
      .join("");
    allPricesEl.innerHTML = `
      <table>
        <thead><tr><th>Dealer</th><th>Price</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  async function onProductChange() {
    const id = productSelect.value;
    resetDealersUI();
    if (!id) return;

    setStatus("Loading prices…");
    try {
      const url = `${PRICING_BASE}?productId=${encodeURIComponent(id)}`;
      const res = await fetch(url);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Pricing HTTP ${res.status}`);
      }
      currentPricing = await res.json();
      setStatus("");
      dealersSection.classList.remove("hidden-section");
      renderDealerList();
      showAllBtn.disabled = currentPricing.length === 0;
    } catch (e) {
      console.error(e);
      setStatus(
        "Could not load pricing. Start Dealer Service on port 3002 (npm start in dealer-service)."
      );
    }
  }

  productSelect.addEventListener("change", onProductChange);
  showAllBtn.addEventListener("click", showAllPrices);

  loadProducts();
})();
