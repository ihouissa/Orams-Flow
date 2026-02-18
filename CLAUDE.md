# Orams Flow — CLAUDE.md

Internal marine yard inventory and order management tool. Read this file to understand the project before making changes.

---

## 1. Project Overview

**Problem:** Marine yard painters waste time walking to the store for materials. The store uses exact-name item lookups in spreadsheets, has no structured order queue, and no visibility into who needs what.

**Solution:** A lightweight internal web tool where painters submit material requests from their workstation, store employees fulfill them through a structured queue, runners deliver items, and supervisors monitor everything in real time.

---

## 2. Architecture

### Stack
- **Backend:** Python + FastAPI + Uvicorn — serves both the REST API and the compiled React SPA in production
- **Frontend:** React 18 + Vite + TanStack Query v5 + Tailwind CSS + React Router v6
- **Database:** SQLite with WAL mode (single `.db` file, zero server overhead, trivially upgradeable to PostgreSQL via connection string)
- **Auth:** Stateless JWT (python-jose). Token stored in `localStorage`. Role embedded in payload — no extra `/me` call needed for UI gating.
- **Search:** `rapidfuzz` (token_set_ratio, case-insensitive) running in-process. Fast enough for catalogs under 5,000 items.

### Roles
| Role | Capabilities |
|---|---|
| `painter` | Browse catalog, submit orders, view own orders, cancel own PENDING orders |
| `store_employee` | View all orders, advance order status, assign runners, adjust inventory stock |
| `runner` | View DISPATCHED orders assigned to them, confirm delivery |
| `supervisor` | Read-only dashboard + all orders view. No write access in MVP. |

### Request Flow
```
Painter submits → Store Employee picks → Store Employee marks ready → Runner delivers
```

### Production Deployment
Vite's `dist/` folder is served directly by FastAPI via a `StarletteHTTPException` 404 handler that falls back to `index.html` for any non-`/api` path. Single process, single port (8000), no Nginx needed.

---

## 3. Database Schema

Six tables. All use SQLAlchemy ORM with mapped columns.

| Table | Purpose | Key Fields |
|---|---|---|
| `users` | All user accounts | `id`, `username`, `password_hash`, `role`, `display_name`, `is_active` |
| `categories` | Catalog groupings | `id`, `name`, `description`, `sort_order` |
| `items` | Inventory catalog | `id`, `category_id`, `sku`, `name`, `unit`, `stock_qty`, `low_stock_threshold`, `is_active` |
| `orders` | One order per painter request session | `id`, `submitted_by`, `status`, `painter_note`, `assigned_runner_id`, timestamps per state transition |
| `order_lines` | Individual items on an order | `id`, `order_id`, `item_id`, `requested_qty`, `fulfilled_qty`, `line_note` |
| `stock_adjustments` | Audit log for all stock changes | `id`, `item_id`, `adjusted_by`, `delta`, `reason`, `order_id` |

### Relationships
```
categories ──< items ──< order_lines >── orders
                                            │
                        submitted_by ─── users
                        assigned_runner_id ─┘
                        stock_adjustments (linked to item + order)
```

### Key Rules
- `items.is_low_stock` is a computed property: `stock_qty <= low_stock_threshold`
- Stock is deducted when an order transitions to `READY` (items leave the shelf when picked, not when delivered)
- Every stock change writes a row to `stock_adjustments` with `reason` and optional `order_id`
- `order_lines` has a unique constraint on `(order_id, item_id)` — no duplicate items per order

---

## 4. Order State Machine

### States
```
PENDING → PICKING → READY → DISPATCHED → DELIVERED
   │           │
   └───────────┴──────────► CANCELLED
```

| State | Triggered by | Meaning |
|---|---|---|
| `PENDING` | System (on create) | Submitted, awaiting store action |
| `PICKING` | Store Employee | Store employee started gathering items |
| `READY` | Store Employee | Items picked, `fulfilled_qty` recorded per line, stock deducted atomically |
| `DISPATCHED` | Store Employee | Runner assigned (`assigned_runner_id` set), items handed off |
| `DELIVERED` | Runner | Delivery confirmed, optional `delivery_note` recorded |
| `CANCELLED` | Painter (own PENDING only), Store Employee | Order voided |

### Enforcement
- Defined in `backend/app/services/order_service.py` as a `VALID_TRANSITIONS` dict
- Invalid transitions return `HTTP 422` immediately
- `DELIVERED` and `CANCELLED` are terminal — no transitions out
- No backward movement (e.g. `READY → PICKING` is invalid)
- Role permissions per transition are enforced in `backend/app/routers/orders.py`

---

## 5. Model Usage Strategy

This project is an internal LAN tool with no AI/LLM features at runtime. Claude model guidance applies to development assistance only:

- **claude-sonnet-4-6** — Default for all development tasks: writing features, debugging, architecture decisions, reading complex code
- **claude-haiku-4-5** — Quick lookups, simple edits, single-file changes, documentation updates
- **claude-opus-4-6** — Reserved for major architectural decisions, complex multi-system refactors, or security-sensitive design reviews

---

## 6. Testing Strategy

MVP uses manual walkthrough testing — no automated test suite yet.

### Phase Checkpoints
1. **Backend catalog:** `GET /api/v1/items?q=paint` returns fuzzy-matched results via `/docs`
2. **Order lifecycle:** Walk PENDING → PICKING → READY (with fulfilled_qty) → DISPATCHED (with runner) → DELIVERED via `/docs` using different role tokens
3. **Stock deduction:** Verify `items.stock_qty` decrements correctly after READY transition
4. **State machine enforcement:** Confirm invalid transitions (e.g. PENDING → DELIVERED) return 422
5. **Frontend E2E:** Complete full order lifecycle through browser UI without touching `/docs`
6. **SPA routing:** Deep routes like `/painter/catalog` serve `index.html` from the FastAPI process

### Key Validation Points
- Fuzzy search must be case-insensitive (lowercased before scoring with `rapidfuzz`)
- `stock_adjustments` table must contain one row per fulfilled line after a READY transition
- Painters cannot see or modify other painters' orders
- Runners can only confirm delivery on orders assigned to them

---

## 7. Constraints & Design Rules

### Technical Limits
- Max ~20 concurrent users (LAN deployment, SQLite WAL handles this comfortably)
- Catalog size < 5,000 items before fuzzy search needs upgrading to SQLite FTS5
- No public internet exposure — internal network only

### MVP Non-Goals (do not add without discussion)
- No ERP / accounting system integration
- No barcode scanning or RFID
- No automated reorder or supplier purchasing
- No approval workflow (supervisor is read-only)
- No mobile app (responsive web only)
- No automated test suite yet
- No granular permissions beyond the four fixed roles

### Key Design Decisions
- **bcrypt version:** Pin `bcrypt>=4.0.1,<5.0.0` — passlib 1.7.4 is incompatible with bcrypt 5.x
- **SPA routing:** Use `StarletteHTTPException` handler, NOT `/{full_path:path}` catch-all route (unreliable in FastAPI when mounted alongside sub-routers)
- **Stock timing:** Deduct on `READY`, not `DELIVERED` — items leave the shelf when picked
- **Auth storage:** JWT in `localStorage`, role decoded client-side for UI gating; backend enforces all permissions independently

---

## 8. Folder Structure

```
Finish-LineV2/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app factory, CORS, router mounts, SPA fallback
│   │   ├── config.py            # Settings via pydantic-settings (.env)
│   │   ├── database.py          # SQLAlchemy engine, WAL pragma, SessionLocal
│   │   ├── dependencies.py      # get_db, get_current_user, role_required()
│   │   ├── models/              # ORM models: user, category, item, order, order_line, stock_adjustment
│   │   ├── schemas/             # Pydantic request/response shapes per resource
│   │   ├── routers/             # FastAPI routers: auth, categories, items, orders, runners, dashboard, users
│   │   └── services/            # Business logic: order_service (state machine), item_service (fuzzy search), stock_service, auth_service
│   ├── scripts/seed.py          # Populates DB with users, categories, and ~24 sample items
│   ├── requirements.txt
│   ├── .env.example
│   └── orams_flow.db            # SQLite database file (gitignore this)
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx             # React root: BrowserRouter, QueryClientProvider, ToastProvider
│   │   ├── App.jsx              # Route definitions + RequireRole guard
│   │   ├── api/                 # Thin fetch wrappers: client.js (auth header), auth.js, items.js, orders.js
│   │   ├── hooks/               # React Query hooks: useItems, useOrders, useAuth, useCategories
│   │   ├── components/          # StatusBadge, Toast/ToastProvider
│   │   └── views/
│   │       ├── Login/           # LoginPage
│   │       ├── Painter/         # PainterLayout, CatalogPage, MyOrdersPage
│   │       ├── StoreEmployee/   # StoreLayout, QueuePage, OrderDetailPage, InventoryPage
│   │       ├── Runner/          # RunnerLayout, DeliveriesPage
│   │       └── Supervisor/      # SupervisorLayout, DashboardPage, AllOrdersPage
│   ├── dist/                    # Built output (served by FastAPI in production)
│   └── vite.config.js           # Proxies /api → localhost:8000 in dev
│
├── start.bat                    # Production: builds frontend if needed, seeds DB, starts server
├── start-dev.bat                # Dev: opens backend + frontend in separate windows
└── CLAUDE.md                    # This file
```

---

## Quick Start

```bash
# First time setup
cd backend
python scripts/seed.py

# Dev mode (two terminals)
python -m uvicorn app.main:app --port 8000 --reload   # terminal 1
cd ../frontend && npm run dev                           # terminal 2
# open http://localhost:5173

# Production (single process)
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
# open http://localhost:8000
```

### Seed Credentials
| Role | Username | Password |
|---|---|---|
| Supervisor | `supervisor1` | `supervisor123` |
| Store Employee | `store1` | `store123` |
| Painter | `painter1` or `painter2` | `paint123` |
| Runner | `runner1` or `runner2` | `run123` |
