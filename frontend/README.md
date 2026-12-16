# Inventory Manager (web)

React + TypeScript client for the inventory API. One page lists items and adds, edits, and deletes them.

Setup, the API, and the other parts of the project are in the [repository README](../README.md).

## Run

```bash
npm install
```

Create `.env.local` in this directory:

```
VITE_API_BASE_URL=http://127.0.0.1:5000/api
```

`VITE_API_BASE_URL` is the API origin plus `/api`. Requests go to `/inventory/` under that base.

```bash
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```
