# Course Pay API

REST API for Course Pay: Express 5, MongoDB (Mongoose) and TypeScript.

## Setup

```bash
cd server
npm install
cp .env.example .env      # then fill in MONGODB_URI and JWT_SECRET
npm run seed              # loads the class catalogue + demo account
npm run dev               # http://localhost:4000/api
```

Check it works: open http://localhost:4000/api/health → `{"status":"ok","database":"connected"}`.

## Running with the website

Use two terminals from the project root:

```bash
npm run dev:api   # API on http://localhost:4000
npm run dev       # website on http://localhost:5173
```

Vite forwards every `/api/...` request from the website to the API (see `vite.config.ts`).
If the API runs on another port, start the website with `API_PROXY_TARGET=http://localhost:PORT`.
For a deployed site whose API is on a different domain, build it with `VITE_API_URL=https://your-api-domain`
and add the site's address to `CORS_ORIGIN` in the server's `.env`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start with auto-reload |
| `npm run seed` | Load classes from `../src/data/classes.ts`, create the demo account (and an admin if `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` are set). Safe to re-run: sessions keep their current spots left. |
| `npm run build` / `npm start` | Compile to `dist/` and run it in production |

## Endpoints

Authenticated routes need `Authorization: Bearer <token>` (the token comes from register/login).
Errors are always `{ "error": "...", "field"?: "...", "issues"?: [{ field, message }] }`.

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/api/health` | – | Server + database status |
| POST | `/api/auth/register` | – | `{ name, email, password, accountType }` → `{ token, user }` |
| POST | `/api/auth/login` | – | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | user | Current user |
| PATCH | `/api/auth/me` | user | `{ name, email, phone?, accountType }` |
| POST | `/api/auth/change-password` | user | `{ currentPassword, newPassword }` |
| GET | `/api/classes` | – | Query: `q, category=STEM,Arts, age=5-8, maxPrice, duration=6,8, mode, open=1, featured=1, sort=recommended\|price-asc\|price-desc\|newest` (same as the site's URL filters) |
| GET | `/api/classes/:idOrSlug` | – | One class |
| POST / PUT / DELETE | `/api/classes[/:id]` | admin | Manage the catalogue. A class with bookings can't be deleted (409) |
| POST | `/api/orders` | optional | Place a booking (guest or signed in). Prices come from the DB; seats are reserved atomically. |
| GET | `/api/orders/mine` | user | Orders placed while signed in or with the account's email |
| GET | `/api/orders/:reference` | owner/admin | One order |
| GET | `/api/orders` | admin | All orders. Query: `page`, `limit`, `q` (reference, parent name or email), `paymentStatus`, `bookingStatus` |
| GET | `/api/orders/stats` | admin | Totals: orders, awaiting payment, paid revenue, seats booked |
| PATCH | `/api/orders/:reference/status` | admin | `{ paymentStatus?, bookingStatus? }` |
| POST | `/api/contact` | – | `{ name, email, message }` |
| GET | `/api/contact` | admin | Messages |
| PATCH | `/api/contact/:id` | admin | `{ handled }`: mark a message dealt with, or new again |

New orders start as `paymentStatus: "awaiting"`, `bookingStatus: "reserved"`. No payment gateway is connected yet. When you add one (for example Paystack), its webhook should mark the order `paid`/`confirmed`.

## Collections (database `coursepay`)

`users`, `classes`, `orders`, `contactmessages`. They are created on first write.
