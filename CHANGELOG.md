# VC2 — Vehicle Command Center — Changelog

> **Purpose:** a complete, human-readable record of every change made to this project: what changed, why, where, and how it was verified.
>
> **Last updated:** 2026-12-31
> **Repository:** https://github.com/SatyanshuSatyam/VC2-VehicleCommandCenter- (public, default branch `main`)
> **Live app:** https://vc2-web.onrender.com · **Live API:** https://vc2-api.onrender.com
> **Companion document:** [PROJECT_HANDBOOK.md](PROJECT_HANDBOOK.md) — deployment, operations, health checks and troubleshooting.

---

## How to keep this file updated

Add a new entry at the **top** of the "Detailed change history" section for every meaningful change (feature, fix, deployment, credential/role change, config change). Include:

1. Date and commit hash (or "live infrastructure change" if no commit).
2. What changed and which files/areas were touched.
3. Why it changed.
4. How it was verified (commands, API checks, UI checks).
5. Any follow-up action required from the owner.

Do **not** put real secrets, API tokens, database passwords or `.env` contents in this file.

---

## Current state at a glance

| Item | Status |
|---|---|
| App | Live at https://vc2-web.onrender.com (Render Static Site, free plan) |
| API | Live at https://vc2-api.onrender.com (Render Web Service, free plan, Singapore) |
| Database | Neon PostgreSQL 17 (project `vc2-fleet`, region `aws-ap-southeast-1`, SSL required) |
| Auth | JWT + bcrypt; separate **User Login** and **Admin Login** tabs; roles `user` and `admin` |
| Demo normal user | `user@vc2fleet.com` / `User@123` (role `user`, User Login tab) |
| Demo admin | `admin@vc2fleet.com` / `Admin@123` (role `admin`, Admin Login tab) |
| Keep-alive | GitHub Actions workflow `.github/workflows/keep-alive.yml` pings health + readiness every 5 minutes |
| Hosted AI assistant | `AI_PROVIDER=disabled` → deterministic VC2 knowledge-base assistant (no external AI key needed) |
| Uploads | Local ephemeral disk on Render free; optional S3-compatible storage via `S3_*` env vars |
| Reference docs | `CHANGELOG.md` (this file), `PROJECT_HANDBOOK.md`, `README.md`, `docs/` |

---

## Commit history (chronological)

| Commit | Date | Message | Area |
|---|---|---|---|
| `264b389` | 2026-05-28 | Initial core services for Fleet Management System | Initial app + API + seed |
| `d68cd9f` | 2026-05-28 | updated gitIgnore | Removed root `.env` from tracking |
| `c63c66f` | 2026-05-28 | changes breaks | Forms, Analytics page, EMI service, helpers, QA checklist |
| `268faca` | 2026-12-16 | Align API and frontend, complete CRUD lifecycles, fix runtime bugs | Major stabilisation pass |
| `0081c25` | 2026-12-16 | Merge pull request #1 from SatyanshuSatyam/raja | Merged `raja` branch |
| `1558530` | 2026-12-16 | Add comprehensive project details documentation | `docs/PROJECT_DETAILS.md` |
| `25d9f4a` | 2026-12-17 | Add scoped AI support assistant and support ticket workflow | AI assistant + tickets |
| `671e9a8` | 2026-12-17 | Add fleet-owner workflow features and refine assistant grounding | Payments, reminders, damage logs, exports, driver screen, expiry alerts |
| `be39875` | 2026-12-18 | Add local Ollama support model with scope safeguards | Local LLM support (feature branch) |
| `be59498` | 2026-12-30 | Add free-tier deployment setup and production hardening | Deployment prep, S3 storage, security fixes |
| `d6e61fd` | 2026-12-30 | Merge branch `feature/ai-support` | Brought AI support work into `main` |
| `307a546` | 2026-12-31 | Add live demo links and keep-alive workflow | Live links, keep-alive GitHub Action |
| `b8fad57` | 2026-12-31 | Add normal-user login and separate admin login | Task 2 — role model + separate login tabs |
| `e25a0c5` | 2026-12-31 | Add changelog and project handbook | Task 1 — long-lived reference documents |
| _(next commit)_ | 2026-12-31 | Add interview preparation guide | `InterviewPrep.md` |

---

## Detailed change history

### 2026-12-31 — Interview preparation guide

**Commit:** docs commit adding `InterviewPrep.md`.

**What changed**
- Added `InterviewPrep.md` in the repository root: interview-ready project explanation, 30-second/2-minute pitches, purpose, feature list, tech-stack reasoning, architecture, database/relations, business formulas, challenges in STAR format, live demo script, 117 interview questions with answers, honest limitations, cheat sheet and pre-interview checklist.
- Updated `PROJECT_HANDBOOK.md` file map and this changelog.

**Why**
- So the project can be explained clearly in interviews and discussed confidently, including trade-offs and known limitations.

**Secrets policy**
- Contains only public showcase demo credentials; no API keys, DB passwords or `.env` contents.

---

### 2026-12-31 — Task 1: long-lived reference documents

**Commits:** this commit (adds `CHANGELOG.md` and `PROJECT_HANDBOOK.md`).

**What changed**
- Added `CHANGELOG.md` (this file) in the repository root with the full project history, commit-by-commit details, live infrastructure changes, verification results and known limitations.
- Added `PROJECT_HANDBOOK.md` in the repository root with day-to-day operations information: live URLs, service/account locations, environment variable names, deployment flow, health checks, troubleshooting runbook, maintenance checklist for returning after a long gap, security/rotation notes and a "where to look" file map.

**Why**
- So the owner can return to the folder months later and immediately understand what changed, whether the site is healthy, and where to look when something breaks.

**Secrets policy**
- Neither file contains API keys, database passwords, JWTs or `.env` contents. Only public demo login credentials (already documented in `README.md`) are listed.

---

### 2026-12-31 — Task 2: normal-user login + separate admin login (`b8fad57`)

**What changed**

*Backend*
- `server/models/User.js`
  - Role enum changed from `('admin', 'operator')` to `('admin', 'user')`.
  - Default role changed from `operator` to `user`.
  - Registration still accepts only `username`, `email`, `password`, so public registration can never create an admin.
- `server/controllers/authController.js`
  - `POST /api/auth/login` now accepts an optional `portal` value (`"user"` or `"admin"`).
  - `portal: "admin"` requires the account role to be `admin`; a normal user gets `403` with "This account does not have admin access. Please use the User Login tab."
  - `portal: "user"` rejects admin accounts with `403` "This is an admin account. Please use the Admin Login tab."
  - Omitting `portal` keeps the old API behaviour (any valid account can log in) for API clients/scripts.
  - Email is trimmed and lower-cased before lookup; wrong credentials still return `401 Invalid credentials`.
  - `publicUser()` continues to strip the bcrypt `password` hash from login/register responses; `GET /api/auth/me` now also uses `publicUser()`.
- `server/utils/schemaPatches.js`
  - Added idempotent patches for existing databases:
    - `ALTER TYPE "enum_users_role" ADD VALUE IF NOT EXISTS 'user'`
    - `ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'user'`
    - `UPDATE "users" SET "role" = 'user' WHERE "role" = 'operator'`
- `server/seeders/seedData.js`
  - Demo accounts are now `admin` (`admin@vc2fleet.com` / `Admin@123`, role `admin`) and `user` (`user@vc2fleet.com` / `User@123`, role `user`).
- `server/seeders/runSeed.js`
  - Seed summary prints the new normal-user and admin credentials.

*Frontend*
- `src/pages/Login.jsx`
  - Added two tabs: **USER LOGIN** (default) and **ADMIN LOGIN**.
  - Each tab shows its matching demo credentials and a **FILL DEMO CREDENTIALS** button.
  - Login request sends `{ email, password, portal }`; server-side role check blocks signing in through the wrong tab.
  - Switching tabs clears the form and any previous error; button text changes to "SIGN IN AS USER" / "SIGN IN AS ADMIN".

*Support assistant / knowledge base*
- `server/utils/supportKnowledge.js`
  - Roles/permissions entry updated to explain normal user vs admin and the two login tabs; title and keywords updated; export entry wording updated ("normal user and admin accounts").
- `server/utils/localModel.js`
  - System prompt overview updated to describe separate User Login / Admin Login tabs and normal user vs admin permissions.
- `server/utils/aiSafety.js`
  - Added `normal user`, `user login`, `admin login` as strong VC2 domain terms (kept `operator` for older questions).

*Documentation*
- `README.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT_DETAILS.md`, `docs/AI_SUPPORT.md` updated with the new demo credentials, role names, login tabs, API behaviour and authorization notes.

*Live database migration (Neon `vc2-fleet`)*
- Added enum value `user`, changed `users.role` default to `user`.
- Migrated the old operator demo row: `username` → `user`, `email` → `user@vc2fleet.com`, password hash → bcrypt hash of `User@123`, `role` → `user`.
- Kept the existing admin row unchanged (`admin@vc2fleet.com` / `Admin@123`, role `admin`).
- Post-migration users: `admin` (role `admin`, id 1) and `user` (role `user`, id 2).

**Verification**
- Local: `node --check` on all changed server files; `npm run lint` clean; `npm run build` succeeded; offline assistant answered "What is the difference between admin and normal user?" with the updated KB entry.
- Live (after Render auto-deploy of `b8fad57`, API + static site both `live`):
  - `GET /api/health` → 200; `GET /api/health/ready` → 200 `db: up`.
  - User tab login (`user@vc2fleet.com` / `User@123`, `portal: "user"`) → 200, role `user`, token returned, no password field.
  - Admin tab login (`admin@vc2fleet.com` / `Admin@123`, `portal: "admin"`) → 200, role `admin`, token returned, no password field.
  - Normal user through Admin tab → 403 with guidance message.
  - Admin through User tab → 403 with guidance message.
  - Wrong password → 401; old `operator@vc2fleet.com` / `Operator@123` → 401.
  - Login without `portal` → 200 (API compatibility preserved).
  - Normal user token: `/api/auth/me` 200 role `user`, `/api/vehicles` 200 (7 vehicles), `/api/support/tickets` 403 "Admin access required".
  - Admin token: `/api/auth/me` 200 role `admin`, `/api/vehicles` 200 (7 vehicles), `/api/support/tickets` 200.
  - Support assistant returns the updated roles answer for both accounts.
  - Live frontend bundle includes `USER LOGIN`, `ADMIN LOGIN`, `FILL DEMO CREDENTIALS`, `user@vc2fleet.com` and the live API URL.

**Follow-up**
- None required for the showcase. For a real deployment, replace the demo accounts with private credentials and rotate the secrets that were shared in chat during setup (see `PROJECT_HANDBOOK.md` → Security).

---

### 2026-12-31 — Live deployment setup and keep-alive (live infrastructure; commit `307a546`)

**Live infrastructure created (no secrets stored in git)**
- **Neon PostgreSQL** project `vc2-fleet` (`solitary-meadow-11347137`), PostgreSQL 17, region `aws-ap-southeast-1`, database `neondb`, owner role `neondb_owner`, SSL required.
  - Seeded once with the demo dataset: 7 vehicles, 6 drivers, 6 clients, 7 bookings, 19 completed trips, expenses, EMI schedules and demo users.
- **Render Web Service `vc2-api`** (`srv-dcqm4o9ksfps739jgb0g`), free plan, Singapore, root directory `server`, build `npm install`, start `npm start`, health check `/api/health`, branch `main`, auto-deploy enabled, URL https://vc2-api.onrender.com.
  - Environment variables set: `NODE_ENV=production`, `DB_HOST`, `DB_PORT=5432`, `DB_NAME=neondb`, `DB_USER=neondb_owner`, `DB_PASSWORD` (secret), `DB_SSL=true`, `DB_SYNC_ON_START=true`, `JWT_SECRET` (random secret), `JWT_EXPIRE=7d`, `CLIENT_ORIGIN=https://vc2-web.onrender.com`, `AI_PROVIDER=disabled`.
- **Render Static Site `vc2-web`** (`srv-dcqm4t88v5cc739llu2g`), free plan, branch `main`, build `npm install && npm run build`, publish directory `dist`, URL https://vc2-web.onrender.com.
  - Environment variables: `VITE_API_URL=https://vc2-api.onrender.com/api`, `VITE_APP_NAME=VC2 Vehicle Command Center`, `NODE_VERSION=22`.
  - SPA rewrite rule configured through Render routes API: `/*` → `/index.html` (rewrite).
- **Cloudflare:** not used. The supplied Cloudflare key was rejected by Cloudflare as invalid format, so the frontend was deployed as a Render Static Site instead. Cloudflare Pages remains an optional alternative in `docs/DEPLOYMENT.md`.

**Keep-alive (commit `307a546`)**
- Added `.github/workflows/keep-alive.yml`: scheduled every 5 minutes (`cron: '*/5 * * * *'`) plus `workflow_dispatch`; pings `https://vc2-api.onrender.com/api/health` and `/api/health/ready` with `curl -fsS`.
- Repo is public, so GitHub Actions minutes are free for this workflow.
- Purpose: keep the Render free web service awake (it sleeps after ~15 minutes without traffic).

**Documentation updates (commit `307a546`)**
- `README.md`: added Live demo section with app URL, API health URL, demo logins, hosting/keep-alive note and hosted assistant note.
- `docs/DEPLOYMENT.md`: updated frontend section for Render Static Site (Option A) with Cloudflare Pages kept as Option B; documented the included keep-alive workflow alongside external monitors.

**Verification performed on the live deployment**
- Frontend `/`, `/vehicles`, `/driver` all return 200 with the React app HTML (SPA rewrite works).
- Frontend bundle contains `https://vc2-api.onrender.com/api`.
- `GET /api/health` 200; `GET /api/health/ready` 200 `db: up`.
- Login works and response does not include a password field.
- `GET /api/vehicles` returns 7 vehicles; dashboard analytics loads.
- CORS preflight from `https://vc2-web.onrender.com` returns 204 with the frontend origin allowed.
- Support assistant answers VC2 questions and refuses off-topic questions (e.g. joke request) using deterministic local KB (`source: local`).
- Damage photo upload → serve via `/uploads/...` → delete damage log → file returns 404 works end-to-end (ephemeral local disk).
- Render deploy status: both API and web services `live`.

**Temporary artifacts**
- Temporary local credential/state files used during deployment were deleted from `%TEMP%\opencode`; no secrets were committed.

---

### 2026-12-30 — Free-tier deployment setup and production hardening (`be59498`)

**What changed**
- Added `render.yaml` (Render Blueprint for the API web service) and `docs/DEPLOYMENT.md` (Neon + Render + free-tier deployment guide).
- Added `public/_redirects` for SPA routing fallback on static hosts.
- `server/server.js`
  - CORS `CLIENT_ORIGIN` now supports a comma-separated list of origins.
  - Added `GET /api/health/ready` which pings PostgreSQL via `sequelize.authenticate()` and returns 503 `db: down` when unavailable.
  - Added graceful shutdown on `SIGTERM`/`SIGINT` (stop accepting connections, close Sequelize, force-exit timeout after 10 s).
  - Morgan logging uses `combined` in production, `dev` otherwise.
  - Uploads are served from S3-compatible storage when configured, otherwise from local `uploads/`.
- `server/config/database.js`
  - Added `DB_SSL=true|1|require` support for hosted PostgreSQL (Neon/Render) with `rejectUnauthorized: false`.
  - Added `DB_SYNC_ON_START=true|1` to run idempotent `sequelize.sync()` + schema patches in production (needed for the fresh showcase database).
- `server/controllers/authController.js`
  - Added `publicUser()` helper to strip the bcrypt password hash from login/register responses (fixed the confirmed password-hash leak).
- `server/utils/fileStorage.js` + `server/package.json` + `server/middleware/uploadMiddleware.js` + `server/controllers/damageLogController.js` + `server/controllers/expenseController.js`
  - Added optional S3-compatible object storage (`@aws-sdk/client-s3`) for receipts and damage photos: `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
  - Local disk remains the default; remote mode streams files back under the same `/uploads/<filename>` URL.
  - Multer/upload error handling improvements (basename sanitisation, error status codes).
- Updated `server/.env.example`, `README.md`, `server/package-lock.json`.

**Why**
- Make the showcase deployable for free on Render + Neon with SSL, health checks, graceful restarts, persistent-upload option and no password-hash leak.

**Verification**
- `npm run lint` clean, `npm run build` succeeds, server syntax checks pass.
- Live deployment checks listed in the 2026-12-31 live deployment entry above.

---

### 2026-12-30 — Merge `feature/ai-support` into `main` (`d6e61fd`)

- Merged the AI support / local model / deployment-prep feature branch into `main` (parents: `671e9a8` on `main` and `be59498` on `feature/ai-support`).
- Local `feature/ai-support` branch still exists at `be59498`.

---

### 2026-12-18 — Local Ollama support model with scope safeguards (`be39875`)

**What changed**
- Added `server/utils/localModel.js`: local Ollama provider (`qwen2.5:3b` by default) for the Support Assistant.
- Reworked `server/utils/supportAssistant.js` to route between the local knowledge base and the model, with grounding, redaction, scope checks, refusal rules and fallback to the deterministic KB when the model is unavailable.
- Updated `server/utils/supportKnowledge.js`, `server/.env.example`, `README.md`, `docs/AI_SUPPORT.md`.

**Notes**
- Local Ollama needs ~2–4 GB RAM, so it is not used on Render's 512 MB free instance; the hosted showcase runs `AI_PROVIDER=disabled` and uses the deterministic KB.

---

### 2026-12-17 — Fleet-owner workflow features and assistant grounding (`671e9a8`)

**What changed**
- Added **Client Payments** tracker (`ClientPayment` model, `/api/payments`, `Payments` page, `PaymentForm`): billed/received/pending amounts and WhatsApp payment reminders.
- Added **Service Reminders** (`ServiceReminder` model, `/api/service-reminders`, `ServiceReminders` page, `ServiceReminderForm`): due date and/or odometer based reminders.
- Added **Damage Log** (`DamageLog` model, `/api/damage`, `DamageLogDialog`, photo upload): before/after trip damage photos and descriptions.
- Added **Driver Screen** (`DriverScreen.jsx`): large Start Trip / End Trip / Upload Bill controls in English, Hindi and Gujarati.
- Added **Excel export** (`server/utils/xlsx.js`, `/api/exports`, `exportService.js`): trips and expenses exported as real `.xlsx` workbooks.
- Added **WhatsApp sharing** (`src/utils/whatsapp.js`): share trip summary / payment reminder via `wa.me`.
- Added **Vehicle document expiry** fields (insurance, PUC, fitness, permit) + `schemaPatches.js` for existing databases + expiry alerts (`fleetAlerts.js`, dashboard/vehicles UI).
- Added odometer validation/warnings (`server/utils/odometer.js`, `src/utils/odometer.js`) and trip/vehicle updates.
- Expanded support knowledge base and assistant grounding; added `docs`-level feature coverage and AI safety terms.

**Verification**
- Covered by API/UI checks recorded in `docs/PROJECT_DETAILS.md` and later live deployment verification (vehicles, trips, uploads, exports).

---

### 2026-12-17 — Scoped AI support assistant and support ticket workflow (`25d9f4a`)

**What changed**
- Backend:
  - `SupportTicket` model + `supportController` + `supportRoutes`:
    - `POST /api/support/assistant` — scoped VC2-only assistant.
    - `POST /api/support/tickets`, `GET /api/support/tickets/mine` — any authenticated user.
    - `GET /api/support/tickets`, `PATCH /api/support/tickets/:id` — admin only (`adminOnly`).
  - `server/utils/aiSafety.js`: injection/jailbreak detection, off-topic refusal, harmful-request refusal, secret/PII redaction, output safety checks.
  - `server/utils/supportKnowledge.js`: curated VC2 knowledge base.
  - `server/utils/supportAssistant.js`: retrieval + deterministic local answerer + optional external OpenAI-compatible provider + escalation.
  - In-memory rate limits: assistant 40 requests/min per user, tickets 10 per 10 min per user.
- Frontend:
  - Floating `SupportAssistant` widget on protected pages with quick prompts, error-context banner (method/path/status/message only), "Raise to support" flow and plain-text replies.
  - `Support` page with ticket list, create dialog, admin all-tickets view and admin update dialog (status, priority, resolution notes).
  - `supportService.js`, `supportError.js`, constants, sidebar/route wiring.
- Docs: `README.md`, `docs/AI_SUPPORT.md`, `server/.env.example`.

---

### 2026-12-16 — Project details documentation (`1558530`)

- Added `docs/PROJECT_DETAILS.md`: comprehensive snapshot of architecture, schema, formulas, API reference, frontend pages, seed data, QA results, git state and known limitations at commit `268faca`.

---

### 2026-12-16 — Merge PR #1 from `raja` (`0081c25`)

- Merged the `raja` feature branch (containing `268faca`) into `main`.

---

### 2026-12-16 — Align API and frontend, complete CRUD lifecycles, fix runtime bugs (`268faca`)

**Highlights**
- Replaced committed env files with `.env.example` templates; ignored real `.env` / `server/.env` and uploaded receipts; removed `setup.cjs`.
- Aligned booking model/UI around rental contracts (`rentalType`, `rate`, `startDate`, `endDate`, `advancePayment`, statuses `active`/`completed`/`cancelled`); removed legacy driver/fare/pickup/drop fields from booking UI.
- Completed CRUD lifecycles for vehicles, drivers, clients, bookings, trips, expenses and EMI payments.
- Vehicle EMI schedule generation/rebuild with paid-installment lock.
- Guards: booking vehicle change blocked after trips exist; booking delete cascade with ongoing-trip guard; driver delete unassigns trips; trip delete releases vehicle/driver and removes linked expenses.
- Trip completion: calculates distance, duration, earnings, driver cost/overtime, updates odometer, frees vehicle/driver, creates driver-payment expense.
- Wired Dashboard/Analytics to real PostgreSQL queries.
- Fixed booking/trip number generation (`beforeValidate` with random suffix); hook and multer filter errors carry `statusCode = 400`.
- Frontend fixes: MUI v9 prop migration (`slotProps.inputLabel`, `slotProps.primary`), Axios 401 interceptor so failed logins do not clear token/reload, ESLint config scoped for React vs Node, shared constants/formatters.
- Updated `README.md`.
- Verification at that time: 66 API checks and 47 headless-Chrome UI checks passed; lint/build clean; temporary PostgreSQL 16.2 on port 55432 (not committed).

---

### 2026-05-28 — Early project commits

- `264b389` **Initial core services for Fleet Management System**: initial React/Vite frontend, Express/Sequelize API, models, controllers, routes, seeders, calculations and utility files. Root `.env` and `server/.env` were initially tracked.
- `d68cd9f` **updated gitIgnore**: removed root `.env` from tracking.
- `c63c66f` **changes breaks**: added entity forms (`VehicleForm`, `DriverForm`, `ClientForm`, `BookingForm`, `TripForm`, `ExpenseForm`, `EMIPaymentForm`), `Analytics` page, `emiService.js`, `helpers.js`, `docs/QA_TEST_CHECKLIST.md` and `server/seedData.js`; updated pages/services/validators.

---

## Live verification log (chronological)

### 2026-12-31 — after Task 2 deploy (`b8fad57`)

```
GET  https://vc2-api.onrender.com/api/health        -> 200 {"status":"ok",...}
GET  https://vc2-api.onrender.com/api/health/ready  -> 200 {"status":"ok","db":"up",...}
POST /api/auth/login {user@vc2fleet.com, User@123, portal:"user"}    -> 200 role=user, no password field
POST /api/auth/login {admin@vc2fleet.com, Admin@123, portal:"admin"} -> 200 role=admin, no password field
POST /api/auth/login {user@vc2fleet.com, User@123, portal:"admin"}   -> 403 admin access message
POST /api/auth/login {admin@vc2fleet.com, Admin@123, portal:"user"}  -> 403 use Admin Login tab message
POST /api/auth/login {user@vc2fleet.com, wrong}                      -> 401 Invalid credentials
POST /api/auth/login {operator@vc2fleet.com, Operator@123}           -> 401 Invalid credentials
GET  /api/auth/me (user token)    -> 200 role=user, no password field
GET  /api/vehicles (user token)   -> 200 count=7
GET  /api/support/tickets (user)  -> 403 Admin access required
GET  /api/support/tickets (admin) -> 200 success=true
POST /api/support/assistant (roles question) -> 200 source=local, updated two-role answer
Frontend bundle: contains USER LOGIN, ADMIN LOGIN, FILL DEMO CREDENTIALS, user@vc2fleet.com, live API URL
Render: api live (dep-dcqmb5uk1f9s739603n0, commit b8fad57), web live (dep-dcqmb5uk1f9s739603jg, commit b8fad57)
```

### 2026-12-31 — initial live deployment (`307a546`)

```
GET  https://vc2-web.onrender.com/           -> 200 app HTML
GET  https://vc2-web.onrender.com/vehicles   -> 200 app HTML (SPA rewrite)
GET  https://vc2-web.onrender.com/driver     -> 200 app HTML (SPA rewrite)
GET  https://vc2-api.onrender.com/api/health -> 200
GET  https://vc2-api.onrender.com/api/health/ready -> 200 db up
POST /api/auth/login (admin) -> 200, token, no password field
GET  /api/vehicles -> 200 count=7
GET  /api/analytics/dashboard -> 200
CORS preflight from frontend origin -> 204 allow-origin=https://vc2-web.onrender.com
POST /api/support/assistant (VC2 question) -> 200 source=local inScope=true
POST /api/support/assistant (joke request) -> 200 inScope=false refusal
Damage upload -> GET /uploads/... 200 -> DELETE damage log 200 -> GET /uploads/... 404
```

---

## Demo accounts

| Role | Login tab | Email | Password |
|---|---|---|---|
| Normal user (`user`) | User Login | `user@vc2fleet.com` | `User@123` |
| Admin (`admin`) | Admin Login | `admin@vc2fleet.com` | `Admin@123` |

These are **public showcase credentials**. Change them before storing any real data.

---

## Known limitations and possible future work

1. **Free-tier hosting:** Render free web service sleeps after ~15 minutes without traffic and has ephemeral local disk; the keep-alive workflow mitigates sleeping but is not an SLA. Render free plan includes 750 instance-hours/month (744 h in a 31-day month).
2. **Uploads:** receipts/damage photos stored on Render local disk disappear on restart/redeploy. Configure `S3_*` env vars (Cloudflare R2 / Backblaze B2 / S3) for persistent uploads.
3. **Hosted AI assistant:** runs deterministic KB fallback (`AI_PROVIDER=disabled`). To use an LLM on Render, add a free Groq or Gemini key and set `AI_PROVIDER=openai`, `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` on the `vc2-api` service. Only sanitized questions + curated KB excerpts are sent, never DB rows or secrets.
4. **In-memory rate limits** (assistant 40/min, tickets 10/10 min) reset on each API restart and are per instance.
5. **Public registration:** `POST /api/auth/register` is public and creates normal `user` accounts only. There is no UI for registration in the showcase, and no admin user-management screen.
6. **Demo credentials are public** in docs and on the login page. Rotate/remove them for real use.
7. **Neon free plan limits:** compute/storage quotas and scale-to-zero apply; check the Neon console for current usage/limits.
8. **Scheduled GitHub Actions on public repos** may be disabled after 60 days of repository inactivity; re-enable from the Actions tab if keep-alive stops running.
9. **No automated test suite in the repo:** verification is via `npm run lint`, `npm run build`, `node --check`, manual checklist (`docs/QA_TEST_CHECKLIST.md` / `docs/AI_SUPPORT.md`) and API smoke tests.
10. **Schema changes:** `sequelize.sync()` only creates missing tables; new columns/enum values must be added as idempotent statements in `server/utils/schemaPatches.js` (or a proper migration system). `npm run seed` is destructive.
11. **Secrets shared in chat during setup:** rotate the Neon API key, Render API key and any Cloudflare credentials that were pasted during deployment. The Cloudflare credentials were not used and can be revoked.
12. **Known app quirks from `docs/PROJECT_DETAILS.md` §15:** seed accounting is intentionally unbalanced all-time; trip edit does not sync linked driver-payment expense; expense receipt old files can be orphaned on local disk; validation is uneven; Vite build emits a large-chunk warning; some legacy helper/service code is unused.

---

## Related documents

- [PROJECT_HANDBOOK.md](PROJECT_HANDBOOK.md) — operations, deployment, health checks, troubleshooting, long-gap checklist.
- [README.md](README.md) — project overview, setup, scripts, domain notes.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — detailed free-tier deployment guide.
- [docs/PROJECT_DETAILS.md](docs/PROJECT_DETAILS.md) — full architecture/API/schema snapshot (from commit `268faca`, partially updated for later changes).
- [docs/AI_SUPPORT.md](docs/AI_SUPPORT.md) — AI support assistant design, safety and verification.
- [docs/QA_TEST_CHECKLIST.md](docs/QA_TEST_CHECKLIST.md) — manual QA checklist (older, partly outdated).
