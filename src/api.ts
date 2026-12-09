import type { AvailabilityStatus, Product, ProductsResponse } from "./types";

const BASE_URL = "https://dummyjson.com";
const PAGE_SIZE = 24;

const KNOWN_STATUSES: string[] = ["In Stock", "Low Stock", "Out of Stock"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// A type on a fetch result is only a promise, not a check. These guards
// verify, at runtime, the fields the UI reads, so a changed API shows the
// error state instead of a broken page. Extend them when the UI reads more.
function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.price === "number" &&
    typeof value.rating === "number" &&
    typeof value.thumbnail === "string" &&
    (value.brand === undefined || typeof value.brand === "string") &&
    typeof value.availabilityStatus === "string" &&
    KNOWN_STATUSES.includes(value.availabilityStatus)
  );
}

function isProductsResponse(value: unknown): value is ProductsResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.products) &&
    value.products.every(isProduct) &&
    typeof value.total === "number"
  );
}

// One typed function owns all fetching. The AbortSignal lets the caller
// cancel a request that a newer search has made stale.
export async function fetchProducts(
  query: string,
  signal?: AbortSignal
): Promise<ProductsResponse> {
  const trimmed = query.trim();
  const url = trimmed
    ? `${BASE_URL}/products/search?q=${encodeURIComponent(trimmed)}&limit=${PAGE_SIZE}`
    : `${BASE_URL}/products?limit=${PAGE_SIZE}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Could not load products (${response.status})`);
  }
  const data: unknown = await response.json();
  if (!isProductsResponse(data)) {
    throw new Error("The products API returned data in an unexpected shape.");
  }
  return data;
}

export type { AvailabilityStatus };
