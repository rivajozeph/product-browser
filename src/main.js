const BASE_URL = "https://dummyjson.com";
const PAGE_SIZE = 24;
const DEBOUNCE_MS = 300;

const searchInput = document.querySelector("#search");
const statusLine = document.querySelector("#status");
const resultsGrid = document.querySelector("#results");
const liveRegion = document.querySelector("#live");

let debounceTimer;
let inFlight = null;

async function fetchProducts(query, signal) {
  const trimmed = query.trim();
  const url = trimmed
    ? `${BASE_URL}/products/search?q=${encodeURIComponent(trimmed)}&limit=${PAGE_SIZE}`
    : `${BASE_URL}/products?limit=${PAGE_SIZE}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Could not load products (${response.status})`);
  }
  return response.json();
}

function productCard(product) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.src = product.thumbnail;
  img.alt = product.title;
  img.width = 300;
  img.height = 300;
  img.loading = "lazy";

  const title = document.createElement("h2");
  title.textContent = product.title;

  const brand = document.createElement("p");
  brand.className = "muted";
  brand.textContent = product.brand ?? "No brand listed";

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = `$${product.price.toFixed(2)}`;

  const rating = document.createElement("span");
  rating.className = "badge";
  rating.textContent = `★ ${product.rating.toFixed(1)}`;

  const stock = document.createElement("span");
  stock.className = "badge";
  stock.textContent = product.availabilityStatus;

  card.append(img, title, brand, price, rating, stock);
  return card;
}

function renderSkeletons() {
  resultsGrid.replaceChildren();
  for (let i = 0; i < 6; i += 1) {
    const skeleton = document.createElement("div");
    skeleton.className = "card skeleton";
    resultsGrid.append(skeleton);
  }
}

function showState(state, message) {
  statusLine.textContent = message;
  statusLine.dataset.state = state;
}

async function load(query) {
  inFlight?.abort();
  const controller = new AbortController();
  inFlight = controller;

  showState("loading", "Loading products...");
  renderSkeletons();
  try {
    const data = await fetchProducts(query, controller.signal);
    if (controller.signal.aborted) return;
    resultsGrid.replaceChildren();
    if (data.products.length === 0) {
      showState("ready", `No products match "${query}". Try another word.`);
      liveRegion.textContent = "No products found.";
      return;
    }
    for (const product of data.products) {
      resultsGrid.append(productCard(product));
    }
    showState("ready", `${data.total} products found.`);
    liveRegion.textContent = `${data.total} products found.`;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    showState("error", "Could not load products. Check your connection and try again.");
    resultsGrid.replaceChildren();
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Retry";
    retry.addEventListener("click", () => load(query));
    resultsGrid.append(retry);
  }
}

searchInput.addEventListener("input", () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    load(searchInput.value);
  }, DEBOUNCE_MS);
});

load("");
