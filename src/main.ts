import { fetchProducts } from "./api";
import type { Product } from "./types";

// Grab every element the page needs, and fail loudly if the HTML changes.
function mustQuery<E extends Element>(selector: string): E {
  const el = document.querySelector<E>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

const searchInput = mustQuery<HTMLInputElement>("#search");
const statusLine = mustQuery<HTMLParagraphElement>("#status");
const resultsGrid = mustQuery<HTMLElement>("#results");
const liveRegion = mustQuery<HTMLDivElement>("#live");

type LoadState = "loading" | "error" | "ready";

const DEBOUNCE_MS = 300;
let debounceTimer: number | undefined;
let inFlight: AbortController | null = null;

function productCard(product: Product): HTMLElement {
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

function renderSkeletons(): void {
  resultsGrid.replaceChildren();
  for (let i = 0; i < 6; i += 1) {
    const skeleton = document.createElement("div");
    skeleton.className = "card skeleton";
    resultsGrid.append(skeleton);
  }
}

function showState(state: LoadState, message: string): void {
  statusLine.textContent = message;
  statusLine.dataset.state = state;
}

async function load(query: string): Promise<void> {
  // Cancel the previous request so a slow old search can never
  // overwrite a newer one.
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
    retry.addEventListener("click", () => void load(query));
    resultsGrid.append(retry);
  }
}

searchInput.addEventListener("input", () => {
  window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    void load(searchInput.value);
  }, DEBOUNCE_MS);
});

void load("");
