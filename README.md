# Orams Flow

An internal inventory and order management tool for a marine boat yard. Painters request materials from their workstation, store employees fulfill orders through a structured queue, runners deliver items dockside, and supervisors get real-time visibility — all without spreadsheets or radio calls.

---

## The Problem

The yard's paint store runs on a spreadsheet. When a painter needs materials, they walk to the store, the store employee looks up the item by exact name, writes it down, and the painter either waits or comes back later. There is no queue, no status visibility, no delivery coordination, and no record of what was requested or when.

The result: painters waste time walking instead of painting. The store has no predictability. Runners have no assigned jobs. Supervisors have no idea what's moving.

## The Thought Process

**Why a web app and not a spreadsheet upgrade?**
Spreadsheets can't support multiple simultaneous roles with different views. A painter shouldn't see every order in the queue. A runner shouldn't be able to advance an order to READY. Role-gating requires a real application layer.

**Why FastAPI + SQLite instead of something heavier?**
This runs on a LAN with ~20 users maximum. There is no reason to stand up Postgres, a separate API server, and a reverse proxy for a tool that will never leave the building. FastAPI serves both the REST API and the compiled React SPA from a single process on port 8000. SQLite in WAL mode handles the concurrency easily. If the yard ever grows, swapping to Postgres is a one-line connection string change.

**Why JWT with the role embedded in the token?**
Every protected route knows what role is allowed without hitting the database. The token is decoded at the middleware layer. No `/me` call, no session table, no extra round-trip. The backend still enforces all permissions independently — the frontend role-gating is for UX only.

**Why fuzzy search instead of exact match?**
The existing spreadsheet requires exact item names, which causes failed lookups constantly. `rapidfuzz` with `token_set_ratio` lets a painter type "blue paint 1L" and find "Marine Topcoat Paint — 1 Litre, Blue" without knowing the catalog's exact naming convention.

**Why deduct stock on READY and not DELIVERED?**
Items physically leave the shelf when the store employee picks them, not when the runner hands them off. Deducting on READY keeps the inventory count accurate to what's actually on the shelf at any moment. A separate `stock_adjustments` audit table records every change with a reason and links it back to the order.

**Why a strict state machine?**
Orders can't go backward. A delivered order can't be un-delivered. A cancelled order can't be restarted. This mirrors how the physical world works — you can't un-pick items that are already in a bag — and prevents data integrity issues caused by accidental clicks or out-of-order API calls.

---

## Roles

| Role | What they can do |
|---|---|
| `painter` | Browse the catalog, submit orders, view their own orders, cancel their own PENDING orders |
| `store_employee` | View all orders, advance order status, assign runners, adjust stock |
| `runner` | View DISPATCHED orders assigned to them, confirm delivery |
| `supervisor` | Read-only dashboard and full order history |

---

## Order Lifecycle

```
PENDING → PICKING → READY → DISPATCHED → DELIVERED
   │           │
   └───────────┴──────────► CANCELLED
```

| State | Who triggers it | What it means |
|---|---|---|
| `PENDING` | System | Order submitted, awaiting store action |
| `PICKING` | Store Employee | Store employee started gathering items |
| `READY` | Store Employee | Items picked, fulfilled quantities recorded, stock deducted |
| `DISPATCHED` | Store Employee | Runner assigned, items handed off |
| `DELIVERED` | Runner | Delivery confirmed at the workstation |
| `CANCELLED` | Painter (own PENDING only) or Store Employee | Order voided |

`DELIVERED` and `CANCELLED` are terminal states. No transitions out.

---

## Tech Stack

**Backend**
- Python 3.12
- FastAPI + Uvicorn (API + SPA host)
- SQLAlchemy 2.x ORM
- SQLite with WAL mode
- python-jose (JWT)
- passlib + bcrypt (password hashing)
- rapidfuzz (fuzzy catalog search)

**Frontend**
- React 19 + Vite 7
- TanStack Query v5 (server state)
- React Router v7
- Tailwind CSS v4
- Lucide React (icons)

---

## Project Structure

```
Finish-LineV2/
├── backend/
│   ├── app/
│   │   ├── main.py              # App factory, CORS, router mounts, SPA fallback
│   │   ├── config.py            # Settings (pydantic-settings + .env)
│   │   ├── database.py          # SQLAlchemy engine, WAL mode, SessionLocal
│   │   ├── dependencies.py      # get_db, get_current_user, role_required()
│   │   ├── models/              # ORM: user, category, item, order, order_line, stock_adjustment
│   │   ├── schemas/             # Pydantic request/response shapes
│   │   ├── routers/             # auth, categories, items, orders, runners, dashboard, users
│   │   └── services/            # order_service (state machine), item_service (fuzzy search),
│   │                            # stock_service, auth_service
│   ├── scripts/seed.py          # Seeds users, categories, and ~24 sample items
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx             # React root: BrowserRouter, QueryClientProvider, ToastProvider
│   │   ├── App.jsx              # Route definitions + RequireRole guard
│   │   ├── api/                 # Fetch wrappers: client.js, auth.js, items.js, orders.js
│   │   ├── hooks/               # useAuth, useItems, useOrders, useCategories
│   │   ├── components/          # StatusBadge, Toast/ToastProvider
│   │   └── views/
│   │       ├── Login/
│   │       ├── Painter/         # CatalogPage, MyOrdersPage
│   │       ├── StoreEmployee/   # QueuePage, OrderDetailPage, InventoryPage
│   │       ├── Runner/          # DeliveriesPage
│   │       └── Supervisor/      # DashboardPage, AllOrdersPage
│   └── vite.config.js           # Proxies /api → :8000 in dev
│
├── start.bat                    # Production start (builds frontend, seeds DB, starts server)
├── start-dev.bat                # Dev start (opens two terminal windows)
└── CLAUDE.md                    # Developer guide and architecture reference
```

---

## Database Schema

Six tables, all SQLAlchemy ORM.

| Table | Purpose |
|---|---|
| `users` | All accounts — role, display name, active flag |
| `categories` | Catalog groupings with sort order |
| `items` | Inventory — SKU, name, unit, stock qty, low-stock threshold |
| `orders` | One per painter request session — status, note, runner assignment, timestamps |
| `order_lines` | Individual items per order — requested qty, fulfilled qty, line note |
| `stock_adjustments` | Full audit log of every stock change with reason and order reference |

`items.is_low_stock` is a computed property: `stock_qty <= low_stock_threshold`. Stock is deducted atomically when an order transitions to `READY`.

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+

### First-time setup

```bash
# 1. Install backend dependencies
cd backend
pip install -r requirements.txt

# 2. Create environment config
cp .env.example .env
# Edit .env and set a SECRET_KEY

# 3. Seed the database
python scripts/seed.py
```

### Development mode (two terminals)

```bash
# Terminal 1 — backend
cd backend
python -m uvicorn app.main:app --port 8000 --reload

# Terminal 2 — frontend
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> Vite proxies all `/api` requests to the backend at `:8000` in dev mode.

### Production mode (single process)

```bash
# Build the frontend
cd frontend
npm run build

# Start the server
cd ../backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open [http://localhost:8000](http://localhost:8000)

FastAPI serves the compiled `dist/` folder and falls back to `index.html` for any non-`/api` path, handling SPA deep-link routing without Nginx.

### Windows convenience scripts

```bat
start.bat       # Production: builds frontend + starts backend
start-dev.bat   # Dev: opens backend and frontend in separate windows
```

---

## Seed Credentials

| Role | Username | Password |
|---|---|---|
| Supervisor | `supervisor1` | `supervisor123` |
| Store Employee | `store1` | `store123` |
| Painter | `painter1` / `painter2` | `paint123` |
| Runner | `runner1` / `runner2` | `run123` |

---

## API Reference

Interactive docs are available at [http://localhost:8000/docs](http://localhost:8000/docs) (Swagger UI) when the backend is running.

Key endpoints:

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Returns JWT token |
| `GET` | `/api/v1/items?q={query}` | Fuzzy search catalog |
| `POST` | `/api/v1/orders` | Submit a new order (painter) |
| `GET` | `/api/v1/orders` | List orders (filtered by role) |
| `PATCH` | `/api/v1/orders/{id}/status` | Advance order state |
| `GET` | `/api/v1/dashboard/summary` | Live metrics (supervisor) |

---

## Design Decisions & Known Constraints

- **Max ~20 concurrent users.** SQLite WAL handles this comfortably. Beyond that, swap the connection string to Postgres.
- **Catalog size < 5,000 items.** `rapidfuzz` runs in-process. Beyond 5,000, migrate search to SQLite FTS5.
- **LAN only.** No public internet exposure is intended or tested.
- **bcrypt pinned to `<5.0.0`.** passlib 1.7.4 is incompatible with bcrypt 5.x — this is a known upstream issue.
- **No automated test suite yet.** MVP validation is done via manual walkthrough against the `/docs` UI and the browser.

---

## License

Internal tool — not for public distribution.
