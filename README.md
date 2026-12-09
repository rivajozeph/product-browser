# Product browser

A searchable product list from a public API (DummyJSON). Session 2 build exercise.

- Fetches products and shows them as cards
- Search box filters with a 300 ms debounce
- Stale searches are cancelled, so old results never overwrite new ones
- Loading skeletons, an error state with Retry, and a friendly empty state

## Run it

```bash
npm install
npm run dev
```
