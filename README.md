# Inventory System

A small inventory manager for tracking stock. One Flask API stores the items, and two clients use it: a React web app and an Expo mobile app. Each item has a name, quantity, category, supplier, and notes.

You can list items, add one, edit one, and delete one. There are no user accounts.

The deployed web app is [inventory-system-navy.vercel.app](https://inventory-system-navy.vercel.app). The API it uses, which the mobile app also calls, is [inventory-system-gg85.onrender.com](https://inventory-system-gg85.onrender.com).

## Parts

### Backend (`backend/`)

Flask application. `app.py` loads a Postgres URL from environment variables, enables CORS for every origin, creates tables on startup, and mounts the inventory routes.

`models/inventory.py` defines `InventoryItem` (`inventory_items`):

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | primary key |
| `name` | string (100) | required |
| `quantity` | integer | required, defaults to 0 |
| `supplier` | string (100) | optional |
| `category` | string (50) | optional |
| `notes` | string (255) | optional |

`routes/inventory_routes.py` is the `/api/inventory` blueprint.

### Web (`frontend/`)

React 19 + TypeScript app built with Vite. The screen is a form plus a table (`src/components/AddItemForm.tsx`, `src/components/InventoryList.tsx`). Edit fills the form with the selected row and saves with `PUT`. Styled with Tailwind CSS. `vite-plugin-pwa` registers it as an installable app named Inventory Manager.

Axios (`src/api.ts`) uses `VITE_API_BASE_URL` as the base URL and calls `/inventory/`, `/inventory/:id`.

### Mobile (`mobile-inventory-app/`)

Expo SDK 53 app (React Native) using Expo Router. The app name in `app.json` is Inventory Manager (`com.ahkar.inventory`).

Tabs:

- **Home** (`app/(tabs)/index.tsx`) lists items. Tap a card to edit it (`app/edit/[id].tsx`). The trash icon deletes it.
- **Summary** (`app/(tabs)/summary.tsx`) shows item count, total units, categories, suppliers, and which items are at quantity 0.
- **Add** (`app/(tabs)/add.tsx`) creates an item.

The mobile screens call `https://inventory-system-gg85.onrender.com` directly. They do not read an environment variable.

## Stack

- **API:** Python, Flask 3, Flask-CORS, Flask-SQLAlchemy, PostgreSQL (`psycopg2`), `python-dotenv`
- **Web:** React 19, TypeScript, Vite 6, Tailwind CSS 4, Axios, vite-plugin-pwa
- **Mobile:** Expo 53, Expo Router 5, React Native 0.79, TypeScript
- **CI:** GitHub Actions (`.github/workflows/ci.yml`) on Python 3.11 and Node.js 20

## API

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/` | `{ "message": "Inventory backend is running" }` |
| `GET` | `/api/inventory/` | all items |
| `POST` | `/api/inventory/` | create an item, returns the item with `201` |
| `PUT` | `/api/inventory/<id>` | update the fields that were sent |
| `DELETE` | `/api/inventory/<id>` | `{ "message": "Item deleted" }` |

`POST` requires `name`. Missing `quantity` becomes `0`. Missing `supplier`, `category`, and `notes` become empty strings.

```json
{
  "id": 1,
  "name": "Widget",
  "quantity": 4,
  "supplier": "Acme",
  "category": "Parts",
  "notes": ""
}
```

```bash
curl -X POST http://127.0.0.1:5000/api/inventory/ \
  -H 'Content-Type: application/json' \
  -d '{"name":"Widget","quantity":4,"category":"Parts","supplier":"Acme","notes":""}'
```

## Run it

Use Python 3.11 and Node.js 20, which is what CI uses.

### Backend

The app reads `user`, `password`, `host`, `port`, and `dbname` (and optional `SECRET_KEY`) and connects with `sslmode=require`. The database has to accept SSL. A hosted Postgres works; a local server only works if SSL is turned on. Tables are created with `db.create_all()` when the process starts. There is no migration tool.

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env` and start the app from that directory so `load_dotenv()` finds the file:

```
SECRET_KEY=change-me
user=postgres
password=secret
host=your-db-host
port=5432
dbname=inventory
```

```bash
python app.py
```

The development server listens on `http://127.0.0.1:5000`.

`backend/render.yaml` is the Render service definition used in production: install from `requirements.txt`, then `flask run --host=0.0.0.0 --port=10000`. That service is on the free plan, and the first request after it has been idle can be slow.

### Web

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```
VITE_API_BASE_URL=http://127.0.0.1:5000/api
```

The value must include `/api`, because the client requests `/inventory/` relative to it. To use the deployed API instead of a local server:

```
VITE_API_BASE_URL=https://inventory-system-gg85.onrender.com/api
```

```bash
npm run dev
```

Vite serves the app at `http://localhost:5173`. `npm run build` writes a production build to `frontend/dist`, and `npm run preview` serves that build.

### Mobile

```bash
cd mobile-inventory-app
npm install
npx expo start
```

Then open the project in Expo Go, an Android emulator, or an iOS simulator. This talks to the deployed API, so you do not need a local backend running. `npm run android` and `npm run ios` start those targets. `npm run web` is also defined; it needs `react-native-web`, which is not in the dependencies yet, and Expo will tell you to install it.

## Tests

The backend check is a pytest sanity test:

```bash
cd backend
pip install pytest
pytest
```

CI on pushes and pull requests to `main` installs the Python dependencies, runs pytest, installs the web dependencies, and runs `npm run build` with `VITE_API_BASE_URL`.
