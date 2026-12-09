# Product browser

A searchable product list built with Vite and strict TypeScript.
Session 3 build exercise: the session 2 searchable list app, ported to TypeScript.

## What it does

- Fetches products from the DummyJSON API and shows them as cards
- Search box filters with a 300 ms debounce
- Stale searches are cancelled with an AbortController, so old results never overwrite new ones
- Loading skeletons, an error state with Retry, and a friendly empty state

## Run it

```bash
npm install
npm run dev
```

## Check the types

```bash
npm run typecheck
```

`strict` is on and there is no `any` in `src/`. The API response types live in
`src/types.ts` and were checked against the real JSON, field by field.

## What the AI got wrong (noted for the exercise)

- It typed `id` as `string`; the API returns a number.
- It made `brand` required; most products have no brand, so it is `brand?: string`
  and the UI falls back to "No brand listed".
- It typed `availabilityStatus` as a plain `string`; the real values are
  "In Stock", "Low Stock" and "Out of Stock", so it is a union type. The first
  version of the union missed "Out of Stock" because the first page of results
  never showed it; the runtime check in `src/api.ts` caught that on a real
  search, which is exactly why the check is there.
- It suggested rendering cards with `innerHTML`, which would let API text run as
  HTML; the cards are built with `createElement` and `textContent` instead.
- It cast the fetch result with `as ProductsResponse`, which only silences the
  compiler. `src/api.ts` now checks the data at runtime (type guards) before
  trusting it, so a changed API shows the error state instead of a broken page.
