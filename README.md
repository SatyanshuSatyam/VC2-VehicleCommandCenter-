# VC2 — Vehicle Command Center

## Live demo

- **App:** https://vc2-web.onrender.com
- **API health:** https://vc2-api.onrender.com/api/health
- **Demo logins (separate User Login and Admin Login tabs):** user `user@vc2fleet.com` / `User@123` · admin `admin@vc2fleet.com` / `Admin@123`

Hosted on free Render (static site + web service) with Neon PostgreSQL; the API is kept awake by the `.github/workflows/keep-alive.yml` ping every 5 minutes. The hosted showcase runs the support assistant with `AI_PROVIDER=disabled` (deterministic VC2 knowledge base); local development can use the free Ollama model (`qwen2.5:3b`) described below.

A fleet-operations and vehicle-rental management application for a small Indian fleet. It replaces the Excel **driver logbook** with a web app that tracks vehicles, drivers, clients, bookings, trips, fuel/maintenance expenses, loan EMIs, and per-vehicle profitability.

The seed data models a 7-car Toyota fleet in Gujarat (Innova Crysta, HyCross, Fortuner, Rumion, Hyryder).

## Features

- JWT login with separate User Login and Admin Login tabs (`user` and `admin` roles)
- Vehicles with EMI loan details and auto-generated installment schedules
- Drivers with licence-expiry warnings, standard/overtime rates
- Clients with vendor type and GST
- Bookings: daily, monthly or per-km rental contracts
- Trips / digital logbook: journey, start/end time, odometer, distance, duration, earnings, driver cost
- Expenses: fuel (litres + price), servicing, repair, insurance, tyre, EMI, driver pay; optional receipt upload
- EMI payments: monthly summary, overdue highlighting, mark-as-paid
- Dashboard and analytics: monthly income vs expenses, per-car break-even, profit margin, top earners
- AI Support Assistant: VC2-only scoped chat helper for navigation/troubleshooting, with privacy redaction, jailbreak resistance and escalation to support tickets

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, MUI, Chart.js, axios, React Router |
| Backend | Node.js, Express 4, Sequelize 6 |
| Database | PostgreSQL |
| Auth | JWT + bcryptjs |
| Uploads | multer (JPG/PNG/WEBP/PDF, max 5 MB) |

## Project structure

```
src/                    React app
  components/           layout, common, forms, charts
  context/              AuthContext, FleetContext
  pages/                Dashboard, Analytics, Vehicles, Drivers, Clients,
                        Bookings, Trips, Expenses, EMIPayments, Support, Login
  components/support/   floating SupportAssistant widget
  services/             axios API clients
  utils/                formatters, validators, constants, support error capture
server/                 Express API
  config/               Sequelize connection
  controllers/          request handlers (including support tickets/assistant)
  middleware/           auth, upload, errors
  models/               User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment, SupportTicket
  routes/               /api/* route definitions (including /api/support)
  seeders/              realistic demo data
  utils/                trip earnings, driver cost, EMI, profitability, support KB & AI safety
docs/                   QA checklist, project details, AI support design
```

## Prerequisites

- Node.js 20+
- PostgreSQL 14+

## Setup

### 1. Database

Create the database and user used by `server/.env`:

```sql
CREATE USER vc2_user WITH PASSWORD 'vc2_secure_password';
CREATE DATABASE vc2_fleet OWNER vc2_user;
```

### 2. Backend

```bash
cd server
copy .env.example .env      # Windows (cp on macOS/Linux)
npm install
npm run seed                # WARNING: force-syncs and wipes/recreates all tables
npm run dev                 # http://localhost:5000
```

Edit `server/.env` first if your PostgreSQL credentials differ. Demo seed data is dated **March 2026**.

### 3. Frontend

From the repository root:

```bash
copy .env.example .env      # Windows (cp on macOS/Linux)
npm install
npm run dev                 # http://localhost:3000
```

`VITE_API_URL` must point to the API (`http://localhost:5000/api`). If you remove it, Vite proxies `/api` and `/uploads` to port 5000.

### 4. Login

| Role | Login tab | Email | Password |
|---|---|---|---|
| Normal user | User Login | user@vc2fleet.com | User@123 |
| Admin | Admin Login | admin@vc2fleet.com | Admin@123 |

Use the **User Login** tab for normal fleet operations and the **Admin Login** tab for admin-level permissions (for example, viewing and updating all support tickets). Each tab only accepts its matching role.

## Scripts

Root:

- `npm run dev` — Vite dev server (port 3000)
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm run preview` — preview production build

Server (`cd server`):

- `npm run dev` — nodemon API server
- `npm start` — plain Node server
- `npm run seed` — recreate schema + demo data (**destructive**)

## Domain notes

- A **booking** is a rental contract (`daily`, `monthly`, `per-km`) with a rate and optional advance.
- A booking can have multiple **trips**. A trip is the unit that produces earnings:
  - daily: days × rate
  - monthly: (days / 30) × rate
  - per-km: distance × rate
- Driver cost = standard hours × standard rate + overtime × overtime rate.
- Completing a trip updates the vehicle odometer, releases the driver/vehicle, and records a driver-payment expense.
- **EMI** installments are generated from a vehicle's loan fields; payments have pending/paid/overdue states.
- Profit = trip earnings − expenses − paid EMI.

## API overview

All routes except `/api/auth/login`, `/api/auth/register` and `/api/health` require `Authorization: Bearer <token>`.

- `/api/auth` — login, register, me
- `/api/vehicles` — CRUD + `/profitability`
- `/api/drivers`, `/api/clients` — CRUD
- `/api/bookings` — CRUD
- `/api/trips` — CRUD + `PUT /:id/complete`
- `/api/expenses` — CRUD (multipart receipt on create/update)
- `/api/emi` — CRUD + `PUT /:id/pay`, `GET /vehicle/:vehicleId`
- `/api/analytics` — `dashboard`, `monthly`, `break-even`, `daily-log`
- `/api/support` — `POST /assistant`, `POST /tickets`, `GET /tickets/mine`, admin `GET /tickets`, admin `PATCH /tickets/:id`

## Support Assistant

The floating Support Assistant (bottom-right on every page) helps users navigate VC2 and troubleshoot errors. It only answers VC2 questions, refuses off-topic/jailbreak/prompt-extraction requests, redacts PII/secrets before processing, and never sends database rows, user records or environment values to an external AI provider.

- **Local model subagent (recommended, free):** set `AI_PROVIDER=ollama` and `OLLAMA_MODEL` (recommended: `qwen2.5:3b`) with [Ollama](https://ollama.com) running locally. Every safe question is sent to the local model, whose relevance classifier decides whether it is about VC2 and refuses anything outside VC2; a deterministic post-classifier check also blocks clear off-topic requests. A second grounded stage answers relevant questions using curated KB excerpts. Only sanitized text is sent; no database rows, user records, tokens, secrets or environment values are shared. See `server/.env.example`.
- **Built-in deterministic fallback:** if the local model is disabled/unavailable or returns invalid/unsafe output, the assistant uses `server/utils/supportKnowledge.js` and deterministic scope guards.
- **Optional external provider:** when the local model is not configured, `AI_API_KEY` can enable an OpenAI-compatible chat completions API server-side with the same sanitized payload.
- **Escalation:** when the assistant cannot help (or the user still needs help), users can raise a query to support as a ticket; the Support page (`/support`) tracks tickets, and admins can view all tickets and update status, priority and resolution notes.

See [`docs/AI_SUPPORT.md`](docs/AI_SUPPORT.md) for architecture, environment variables, API details and manual verification steps.

> New table: `support_tickets` is created from the `SupportTicket` model. In development, restart the API so `sequelize.sync()` creates it. For existing demo databases, `npm run seed` recreates all tables (**destructive**); production deployments should add the table via migration.

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for the free showcase deployment (Cloudflare Pages + Render free web service + Neon PostgreSQL + keep-alive monitor + optional S3-compatible upload storage). `render.yaml` defines the API service; `public/_redirects` provides SPA routing fallback.

Health endpoints: `/api/health` (process liveness) and `/api/health/ready` (also pings PostgreSQL).

## Testing

Use `docs/QA_TEST_CHECKLIST.md` for manual end-to-end checks. There is no automated test suite yet.

## Notes

- `.env` files are intentionally not committed. Copy the `.example` files.
- Receipts are stored in `server/uploads/` (local dev) or an optional S3-compatible bucket (`S3_*` env vars), and served at `/uploads/...`.
- `server/config/database.js` uses `sequelize.sync()` in development (creates missing tables, does not alter existing ones). Re-run `npm run seed` after model changes.
- For production, set `NODE_ENV=production`, a strong `JWT_SECRET`, and a locked-down `CLIENT_ORIGIN` (comma-separated list allowed). Use `DB_SSL=true` for hosted PostgreSQL and `DB_SYNC_ON_START=true` only if you want idempotent table creation on boot.
- AI provider settings are optional and live in `server/.env` (local Ollama: `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_MS`; optional external: `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, `AI_TIMEOUT_MS`). Never commit real keys or share them in support tickets.
