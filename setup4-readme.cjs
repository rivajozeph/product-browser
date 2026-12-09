// Run inside your product-browser folder: node <this-file>
// It writes the project files for this step. Safe to run again.
const fs = require("fs");
const path = require("path");

const files = {
  "README.md": "# Product browser\n\nA searchable product list built with Vite and strict TypeScript.\nSession 3 build exercise: the session 2 searchable list app, ported to TypeScript.\n\n## What it does\n\n- Fetches products from the DummyJSON API and shows them as cards\n- Search box filters with a 300 ms debounce\n- Stale searches are cancelled with an AbortController, so old results never overwrite new ones\n- Loading skeletons, an error state with Retry, and a friendly empty state\n\n## Run it\n\n```bash\nnpm install\nnpm run dev\n```\n\n## Check the types\n\n```bash\nnpm run typecheck\n```\n\n`strict` is on and there is no `any` in `src/`. The API response types live in\n`src/types.ts` and were checked against the real JSON, field by field.\n\n## What the AI got wrong (noted for the exercise)\n\n- It typed `id` as `string`; the API returns a number.\n- It made `brand` required; most products have no brand, so it is `brand?: string`\n  and the UI falls back to \"No brand listed\".\n- It typed `availabilityStatus` as a plain `string`; the real values are\n  \"In Stock\", \"Low Stock\" and \"Out of Stock\", so it is a union type. The first\n  version of the union missed \"Out of Stock\" because the first page of results\n  never showed it; the runtime check in `src/api.ts` caught that on a real\n  search, which is exactly why the check is there.\n- It suggested rendering cards with `innerHTML`, which would let API text run as\n  HTML; the cards are built with `createElement` and `textContent` instead.\n- It cast the fetch result with `as ProductsResponse`, which only silences the\n  compiler. `src/api.ts` now checks the data at runtime (type guards) before\n  trusting it, so a changed API shows the error state instead of a broken page.\n"
};

for (const [name, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(name), { recursive: true });
  fs.writeFileSync(name, content);
  console.log("wrote " + name);
}

console.log("Done.");
