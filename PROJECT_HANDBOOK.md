# VC2 — Vehicle Command Center — Project Handbook

> **What this file is:** the operational handover/runbook for this project. If you come back to this folder after weeks or months and need to know *what is live, how it is deployed, whether it is healthy, and where to look when something breaks*, start here.
>
> **Last updated:** 2026-12-31
> **Companion document:** [CHANGELOG.md](CHANGELOG.md) — full history of every change.
> **Secrets policy:** this file intentionally contains **no API keys, database passwords, JWTs or `.env` contents**. Only public showcase demo logins are listed.

---

## 1. If you just came back after a long time — 60-second check

Do these in order:

1. **Open the app:** https://vc2-web.onrender.com — does the login page load?
2. **Check API liveness:** https://vc2-api.onrender.com/api/health → expect `{"status":"ok",...}`.
   - If it takes 30–60 seconds, the Render free service was asleep; wait and retry.
3. **Check database readiness:** https://vc2-api.onrender.com/api/health/ready → expect `{"status":"ok","db":"up",...}`.
   - `503 {"status":"error","db":"down"}` means the API is up but cannot reach Neon PostgreSQL.
4. **Log in on both tabs:**
   - **User Login:** `user@vc2fleet.com` / `User@123` → should reach Dashboard and see 7 vehicles.
   - **Admin Login:** `admin@vc2fleet.com` / `Admin@123` → should reach Dashboard; Support page shows all-tickets tab.
5. **Check the keep-alive workflow:** GitHub repo → **Actions** → "Keep VC2 API awake" should have recent green runs (every ~5 min). If it is disabled/paused, re-enable it (see §9.11).
6. **Check Render dashboard:** both `vc2-api` and `vc2-web` should show **Live**, latest deploy commit should match `main`.
7. **Check Neon dashboard:** project `vc2-fleet` should be active and within free-plan usage.

If all of the above are good, the project is healthy. Detailed checks and fixes are below.

---

## 2. Live URLs and logins

| Item | Value |
|---|---|
| Frontend app | https://vc2-web.onrender.com |
| API base | https://vc2-api.onrender.com (frontend calls `https://vc2-api.onrender.com/api`) |
| API liveness | https://vc2-api.onrender.com/api/health |
| API + DB readiness | https://vc2-api.onrender.com/api/health/ready |
| API docs | None (Express JSON API; route files are in `server/routes/`) |
| Repository | https://github.com/SatyanshuSatyam/VC2-VehicleCommandCenter- (public, branch `main`) |
| Live frontend dashboard | https://dashboard.render.com/static/srv-dcqm4t88v5cc739llu2g |
| Live API dashboard | https://dashboard.render.com/web/srv-dcqm4o9ksfps739jgb0g |
| Neon console project | https://console.neon.tech/app/projects/solitary-meadow-11347137 |

### Demo accounts (public showcase credentials)

| Role | Login tab | Email | Password | Can do |
|---|---|---|---|---|
| Normal user (`user`) | **User Login** | `user@vc2fleet.com` | `User@123` | Fleet modules, analytics, assistant, own support tickets; **cannot** access admin-only endpoints |
| Admin (`admin`) | **Admin Login** | `admin@vc2fleet.com` | `Admin@123` | Everything a user can do, plus view all support tickets and update ticket status/priority/resolution notes |

Login rules enforced by `POST /api/auth/login` when `portal` is sent:
- `portal: "user"` rejects admin accounts (`403` — use Admin Login tab).
- `portal: "admin"` rejects non-admin accounts (`403` — use User Login tab).
- Omitting `portal` (API/curl clients) allows any valid account.
- Wrong email/password → `401 Invalid credentials`.
- Responses never include the password hash.

> These credentials are public in the repo and on the login page. Change them before putting any real data in the system.

---

## 3. Architecture at a glance

```
Browser
  │
  ├─► Render Static Site "vc2-web" (free, global CDN)
  │     React 19 + Vite 8 build in dist/
  │     SPA rewrite: /* → /index.html
  │     VITE_API_URL baked in at build time = https://vc2-api.onrender.com/api
  │
  └─► Render Web Service "vc2-api" (free, Singapore, Node/Express)
        ├─ /api/auth, /api/vehicles, /api/drivers, /api/clients, /api/bookings,
        │  /api/trips, /api/expenses, /api/emi, /api/analytics, /api/support,
        │  /api/damage, /api/payments, /api/service-reminders, /api/exports
        ├─ /api/health, /api/health/ready
        ├─ /uploads/*  (local ephemeral disk by default, or S3-compatible if S3_* set)
        └─► Neon PostgreSQL 17 (free, AWS ap-southeast-1, SSL required)
              project "vc2-fleet", database "neondb", role "neondb_owner"
```

- **Auth:** JWT Bearer tokens (`JWT_SECRET`, 7-day expiry) + bcrypt password hashes. Admin-only routes use `adminOnly` middleware (currently support ticket list/update).
- **Uploads:** multer; JPG/PNG/WEBP/PDF, max 5 MB. Default local disk on Render is **ephemeral** (lost on restart/redeploy).
- **Support assistant:** hosted with `AI_PROVIDER=disabled` → deterministic built-in VC2 knowledge base (`server/utils/supportKnowledge.js`), no external AI calls. Optional Groq/Gemini/Ollama providers are implemented but not enabled live.
- **Keep-alive:** GitHub Actions cron every 5 minutes pings `/api/health` and `/api/health/ready`.

---

## 4. Where everything lives (accounts and services)

| Thing | Where | Notes |
|---|---|---|
| Source code | GitHub `SatyanshuSatyam/VC2-VehicleCommandCenter-` | Public repo; `main` is production branch |
| Local folder | `C:\Users\satya\Downloads\webDev Project\VC2(VehicleCommandCenter)` | Working copy on this machine |
| Frontend hosting | Render Static Site `vc2-web` (`srv-dcqm4t88v5cc739llu2g`) | Free plan, auto-deploys `main` |
| API hosting | Render Web Service `vc2-api` (`srv-dcqm4o9ksfps739jgb0g`) | Free plan, Singapore, auto-deploys `main` |
| Database | Neon project `vc2-fleet` (`solitary-meadow-11347137`) | PG 17, region `aws-ap-southeast-1` |
| DB host | `ep-royal-butterfly-br8we6gr.c-6.ap-southeast-1.aws.neon.tech` | Port 5432, database `neondb`, user `neondb_owner`, SSL required |
| API secrets | Render → `vc2-api` → Environment | `DB_PASSWORD`, `JWT_SECRET`, etc. — not in repo |
| Frontend build vars | Render → `vc2-web` → Environment | `VITE_API_URL`, `VITE_APP_NAME`, `NODE_VERSION` |
| Keep-alive scheduler | GitHub → repo → Actions → `.github/workflows/keep-alive.yml` | Uses free public-repo Actions minutes |
| Neon/Render management API keys | Password manager / your account settings | **Not stored in repo.** Rotate any keys that were shared in chat. |
| Cloudflare | Not used | Supplied key was invalid format; Cloudflare Pages remains an optional alternative in `docs/DEPLOYMENT.md` |

---

## 5. Environment variables reference

Never commit real values. Configure these in Render dashboard (or local `.env` files that are git-ignored).

### 5.1 API — Render `vc2-api`

| Key | Current live value / status | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Production logging/CORS/sync behaviour |
| `DB_HOST` | Neon host (see §4) | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `neondb` | Database name |
| `DB_USER` | `neondb_owner` | Database user |
| `DB_PASSWORD` | Secret (set in Render) | Database password — rotate if exposed |
| `DB_SSL` | `true` | Required for Neon |
| `DB_SYNC_ON_START` | `true` | Runs idempotent `sequelize.sync()` + `schemaPatches` at boot (never drops data) |
| `JWT_SECRET` | Secret (random, set in Render) | Signs login tokens; changing it logs everyone out |
| `JWT_EXPIRE` | `7d` | Token lifetime |
| `CLIENT_ORIGIN` | `https://vc2-web.onrender.com` | Allowed browser origin(s); comma-separated list supported |
| `AI_PROVIDER` | `disabled` | Deterministic KB assistant; set `openai` + key to enable hosted LLM |
| `AI_API_KEY` | Not set | Optional Groq/Gemini key (server-side only) |
| `AI_BASE_URL` | Not set live | e.g. `https://api.groq.com/openai/v1` |
| `AI_MODEL` | Not set live | e.g. `llama-3.3-70b-versatile` |
| `AI_TIMEOUT_MS` | Not set live (default 15000) | External AI request timeout |
| `OLLAMA_BASE_URL` / `OLLAMA_MODEL` / `OLLAMA_TIMEOUT_MS` | Not used live | Local Ollama only (`http://127.0.0.1:11434`, `qwen2.5:3b`) |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` / `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` / `S3_FORCE_PATH_STYLE` | Not set live | Optional persistent upload storage (Cloudflare R2 / B2 / S3 / MinIO) |
| `PORT` | Set automatically by Render | Local default 5000 |

`render.yaml` is the Blueprint for the API service. Note: it sets `AI_PROVIDER=openai` with Groq defaults for fresh Blueprint deploys; the **current live service** has `AI_PROVIDER=disabled` and no `AI_API_KEY`, so it uses the deterministic KB. If you create a new Blueprint, set `AI_PROVIDER=disabled` or provide `AI_API_KEY`.

### 5.2 Frontend — Render `vc2-web`

| Key | Current live value | Purpose |
|---|---|---|
| `VITE_API_URL` | `https://vc2-api.onrender.com/api` | API base URL baked into the JS bundle **at build time** |
| `VITE_APP_NAME` | `VC2 Vehicle Command Center` | App display name |
| `NODE_VERSION` | `22` | Build-time Node version |

**Important:** changing `VITE_API_URL` requires a **rebuild/redeploy** of the static site (env var changes on Render normally trigger one; verify a new deploy ran).

### 5.3 Local development

- Root `.env` (from `.env.example`): `VITE_API_URL=http://localhost:5000/api`, `VITE_APP_NAME=...`.
- `server/.env` (from `server/.env.example`): `PORT=5000`, `NODE_ENV=development`, `CLIENT_ORIGIN=http://localhost:3000`, local `DB_*` values (`DB_SSL=false`), `JWT_SECRET`, `AI_PROVIDER=ollama` or `disabled`, optional `S3_*`.

---

## 6. Deployment flow

### 6.1 Normal deploy (auto)

1. Make changes locally on `main` (or merge a feature branch into `main`).
2. Run checks locally (see §10.2).
3. Commit and push to `main`:
   ```powershell
   git add <files>
   git commit -m "Describe the change"
   git push origin main
   ```
4. Render auto-deploys **both** services from `main`:
   - `vc2-api`: builds `server/` (`npm install`), starts `npm start`, health check `/api/health`.
   - `vc2-web`: builds repo root (`npm install && npm run build`), publishes `dist/`.
5. Wait for both deploys to show **Live** (API ~30–60 s, static site ~30–60 s).
6. Verify live (see §8.3).

### 6.2 Manual redeploy / rollback

- **Render dashboard → service → Manual Deploy → Deploy latest commit** (or "Clear build cache & deploy").
- **Rollback:** Render dashboard → Deploys → pick a previous successful deploy → **Rollback**, or revert the commit on `main` (`git revert <hash>` + push) and let auto-deploy run.
- **Ordering for env changes:**
  - Changing API env vars (`CLIENT_ORIGIN`, DB, JWT, AI): save on `vc2-api` (Render restarts/redeploys API).
  - Changing `VITE_API_URL`: save on `vc2-web`, then confirm a new static deploy built with the new value.
  - If frontend domain changes: update `CLIENT_ORIGIN` on `vc2-api` to the new URL (comma-separated list allowed) and redeploy API.

### 6.3 Static site settings (already configured)

- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Rewrite rule: `/*` → `/index.html` (type: Rewrite) — required so refreshing `/vehicles`, `/driver`, etc. returns the React app instead of 404.
- `public/_redirects` also exists for Cloudflare Pages / Netlify-style hosts.

### 6.4 API settings (already configured)

- Root Directory: `server`
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`
- Instance Type: Free, Region: Singapore
- Auto-Deploy: Yes, branch `main`

### 6.5 Custom domain (if added later)

1. Add the domain in Render for `vc2-web` (and/or `vc2-api`).
2. Add the frontend origin to `CLIENT_ORIGIN` on `vc2-api` (comma-separated, no trailing slash), e.g. `https://vc2-web.onrender.com,https://yourdomain.com`.
3. If the API URL changes, update `VITE_API_URL` on `vc2-web` and redeploy both.
4. Re-run live checks in §8.3.

---

## 7. Database operations (Neon PostgreSQL)

### 7.1 What is in the database

Seeded showcase dataset (dated March 2026 in the seed templates):
- **7 vehicles** (with EMI schedules where applicable), **6 drivers**, **6 clients**, **7 bookings**, **19 completed trips**, expenses, client payments/service reminders/damage logs as created through the app.
- **2 users:** `admin` (`admin@vc2fleet.com`, role `admin`) and `user` (`user@vc2fleet.com`, role `user`).
- Support tickets created through the app (currently 0 at last verification).
- Tables are created by Sequelize models; schema patches add new columns/enum values idempotently.

### 7.2 Schema changes / migrations

- There is no formal migration folder. `server/config/database.js` runs `sequelize.sync()` (creates missing tables, does **not** alter existing columns) and then `applySchemaPatches()` from `server/utils/schemaPatches.js` when `NODE_ENV=development` or `DB_SYNC_ON_START=true`.
- Add new columns/enum values/defaults as idempotent SQL statements in `server/utils/schemaPatches.js` (examples: vehicle expiry columns, `enum_users_role` adding `'user'`, default role change, operator→user role update).
- `npm run seed` (`server/seeders/runSeed.js`) runs `sequelize.sync({ force: true })` and **drops/recreates all tables** — destructive. Only run it when you intend to reset the database to demo data.

### 7.3 Seed against Neon (only when you want a full reset)

From `server/`, set `DB_HOST`, `DB_PORT=5432`, `DB_NAME=neondb`, `DB_USER=neondb_owner`, `DB_PASSWORD=<Neon password>`, `DB_SSL=true`, `NODE_ENV=production` in the shell (or a temporary local `.env` you do not commit), then run `npm run seed`. This wipes and recreates all demo data and resets demo users to `admin@vc2fleet.com / Admin@123` and `user@vc2fleet.com / User@123`.

> Never paste the Neon password into files in the repo. Prefer entering it in the Neon console/Render env vars.

### 7.4 Changing demo passwords / adding users

There is no self-service password reset or user-management UI.
- **Reset a password:** update the `users` row in Neon with a bcrypt hash (cost 10) of the new password. You can do this in the Neon SQL editor or with a small local Node script using `bcryptjs` and `pg` (run locally with credentials in environment variables, not committed).
- **Add a normal user:** insert into `users` with `role='user'` and a bcrypt hash; or `POST /api/auth/register` with `{ username, email, password }` (public endpoint, creates role `user` only).
- **Add an admin:** insert/update `users.role='admin'` directly in the database; public registration cannot create admins.
- After changing `JWT_SECRET` or passwords, existing tokens remain valid until expiry unless the secret is rotated; rotate `JWT_SECRET` to force all sessions out.

### 7.5 Backup / restore

- Neon console → project `vc2-fleet` → **Branches / Backups / Restore** (Neon keeps history/branches depending on plan; check the console for available restore points).
- For an ad-hoc logical backup (run locally, password via env var):
  ```powershell
  pg_dump "postgresql://neondb_owner:<password>@ep-royal-butterfly-br8we6gr.c-6.ap-southeast-1.aws.neon.tech/neondb?sslmode=require" -Fc -f vc2-backup.dump
  ```
  Keep dump files out of git (they contain data).
- Neon free plan has compute/storage limits and scales to zero when idle; data persists. Check the Neon console → Billing/Usage for current limits.

---

## 8. Health checks and monitoring

### 8.1 Endpoints

| Endpoint | Checks | Healthy response | Unhealthy response |
|---|---|---|---|
| `GET /api/health` | API process only (no DB) | `200 {"status":"ok","app":"VC2 Vehicle Command Center","ts":"..."}` | Connection error / 502 / timeout |
| `GET /api/health/ready` | API + PostgreSQL (`sequelize.authenticate()`) | `200 {"status":"ok","db":"up","ts":"..."}` | `503 {"status":"error","db":"down","ts":"..."}` |

Render's own health check uses `/api/health`.

### 8.2 Keep-alive workflow

- File: `.github/workflows/keep-alive.yml`
- Schedule: `cron: '*/5 * * * *'` (every 5 minutes) + manual `workflow_dispatch`.
- Action: `curl -fsS --max-time 60` against `/api/health` and `/api/health/ready`.
- Why: Render Free spins a web service down after ~15 minutes without traffic; the next request then takes ~30–60 s cold start. Pinging keeps it awake. Render's 750 free instance-hours/month covers a full month (744 h) for one always-on service.
- Check: GitHub repo → **Actions** → **Keep VC2 API awake** → latest run should be green.
- Manual trigger: Actions → Keep VC2 API awake → **Run workflow**.
- **Long-gap caveat:** GitHub automatically disables scheduled workflows on public repos after **60 days of repository inactivity**. If the site feels slow after a long break, open the Actions tab and re-enable the workflow (or push any commit / run it manually). Occasional schedule delays can also happen under GitHub load; a brief Render cold start is still possible.
- Alternative/backup: add a free external monitor (UptimeRobot / cron-job.org) pinging `https://vc2-api.onrender.com/api/health` every 5 minutes.

### 8.3 Manual verification commands

PowerShell:

```powershell
# Liveness
Invoke-RestMethod https://vc2-api.onrender.com/api/health

# Readiness (DB)
Invoke-RestMethod https://vc2-api.onrender.com/api/health/ready

# Frontend + SPA route
(Invoke-WebRequest -UseBasicParsing https://vc2-web.onrender.com/).StatusCode
(Invoke-WebRequest -UseBasicParsing https://vc2-web.onrender.com/vehicles).StatusCode
```

curl (bash / Git Bash / WSL):

```bash
curl -fsS https://vc2-api.onrender.com/api/health
curl -fsS https://vc2-api.onrender.com/api/health/ready
```

Login smoke test (PowerShell):

```powershell
$body = @{ email = 'user@vc2fleet.com'; password = 'User@123'; portal = 'user' } | ConvertTo-Json
$login = Invoke-RestMethod -Method Post -Uri https://vc2-api.onrender.com/api/auth/login -ContentType 'application/json' -Body $body
$login.user.role          # user
$headers = @{ Authorization = "Bearer $($login.token)" }
(Invoke-RestMethod -Uri https://vc2-api.onrender.com/api/vehicles -Headers $headers).count   # 7
```

Expected security checks:
- User token on `GET /api/support/tickets` → `403 Admin access required`.
- Admin token on `GET /api/support/tickets` → `200`.
- Admin credentials with `portal:'user'` → `403`; user credentials with `portal:'admin'` → `403`.

### 8.4 Where to see logs and status

| What | Where |
|---|---|
| API runtime logs / deploy logs / events | Render → `vc2-api` → Logs / Events |
| Static site build logs | Render → `vc2-web` → Logs / Events |
| Deploy status / history | Render dashboard each service → Deploys |
| Database status / queries / usage | Neon console → project `vc2-fleet` → Monitoring / SQL Editor / Branches / Billing |
| Keep-alive run history | GitHub → Actions → Keep VC2 API awake |
| Code history / who changed what | GitHub commits / local `git log`; see `CHANGELOG.md` |

---

## 9. Troubleshooting runbook — "something broke, where do I look?"

### 9.1 The frontend URL does not load / blank page

1. Check Render → `vc2-web` → Deploys: is the latest deploy **Live** or **Build failed**? Open build logs if failed.
2. Check the browser devtools Network/Console:
   - 404 on `/assets/...` or wrong API URL → `VITE_API_URL` issue or stale build; check env var and redeploy.
   - Blank page after refresh on a sub-route (`/vehicles`) → SPA rewrite missing; verify `/*` → `/index.html` Rewrite rule in Render static site settings (or `public/_redirects` if using another host).
3. If build fails, reproduce locally: `npm install && npm run build` and fix the error; push to `main`.

### 9.2 Page loads but data fails / "Failed to fetch" / CORS errors

1. Open https://vc2-api.onrender.com/api/health. If it is slow, the free API was asleep; wait/retry. If it is down/502, see §9.3.
2. Check `CLIENT_ORIGIN` on `vc2-api`: it must exactly match the browser origin (`https://vc2-web.onrender.com`, no trailing slash; comma-separate multiple origins). Save env var and let API redeploy.
3. Check `VITE_API_URL` on `vc2-web` is `https://vc2-api.onrender.com/api` (not localhost, not missing `/api`) and that the static site rebuilt after the last change.
4. Check browser devtools Network for the failing request status:
   - 401 → token missing/expired or `JWT_SECRET` changed; log in again.
   - 403 → normal user hitting admin-only endpoint (expected) or wrong login tab.
   - 500 → check Render API logs for the stack trace.
   - CORS blocked → `CLIENT_ORIGIN` mismatch.

### 9.3 API unreachable / 502 / 503 / timeouts

1. Render → `vc2-api` → Events/Logs: did the service crash on boot? Typical boot failures: bad `DB_*` env values (DB connection failure exits the process), missing `JWT_SECRET`, build/npm error.
2. Render free service asleep → first request can take 30–60 s; open `/api/health` and wait.
3. If Render shows suspended/usage limit → check Render billing/usage (free 750 instance-hours/month per workspace; other free services in the same workspace share it). Wait for reset or upgrade.
4. If logs show `PostgreSQL connection failed` → go to §9.4.

### 9.4 `/api/health` is 200 but `/api/health/ready` returns 503 `db: down`

1. Neon console → project `vc2-fleet`: is it active, any incidents/usage limits? A scale-to-zero Neon project should wake on query; try opening SQL Editor and running `SELECT 1;`.
2. Verify Render env vars on `vc2-api`: `DB_HOST`, `DB_PORT=5432`, `DB_NAME=neondb`, `DB_USER=neondb_owner`, `DB_PASSWORD`, `DB_SSL=true`.
3. If the Neon password was rotated/reset, update `DB_PASSWORD` on Render and save (API redeploys).
4. Check Neon free-plan storage/compute limits in the console → Billing/Usage.
5. After fixing, hit `/api/health/ready` until it returns `db: up`, then test login.

### 9.5 Login fails

| Symptom | Likely cause / fix |
|---|---|
| `Invalid credentials` (401) | Wrong email/password, or database was re-seeded/reset. Demo creds: `user@vc2fleet.com / User@123` (User tab), `admin@vc2fleet.com / Admin@123` (Admin tab). Old `operator@vc2fleet.com` no longer exists. |
| "This account does not have admin access…" (403) | Normal user tried **Admin Login** tab — switch to **User Login**. |
| "This is an admin account…" (403) | Admin tried **User Login** tab — switch to **Admin Login**. |
| Logged out unexpectedly | Token expired (7 days) or `JWT_SECRET` was changed/redeployed — log in again. |
| Login page shows error after deploy | Hard-refresh (Ctrl+F5) to load the new bundle; verify API health. |
| "Not authorised — no token" | Token missing in localStorage; log in again. |

### 9.6 Normal user gets 403 on admin features

- Expected: `GET /api/support/tickets` and `PATCH /api/support/tickets/:id` are admin-only. The Support page shows the all-tickets tab/actions only for role `admin`. Use **Admin Login** for admin tasks.

### 9.7 Data is missing / looks reset

1. Remember: the database is Neon, not Render disk. Restarting/redeploying Render does **not** reset Neon data.
2. Did someone run `npm run seed` against Neon? It force-drops and recreates all tables. Check Neon tables/counts in SQL Editor; restore from a Neon branch/backup if available.
3. Check Neon project/branch in use matches the connection details in Render `DB_*` env vars.
4. Note the seed dataset is dated March 2026, so "today"-based views (expenses/trips by month) may look empty for the current month — that is expected demo data behaviour, not data loss.

### 9.8 Uploaded receipt/damage photo returns 404 after a while

- Cause: Render free local disk is ephemeral; files saved under `server/uploads` are lost on every restart/redeploy. Database rows keep the `/uploads/<filename>` URL, so the link 404s.
- Fix for showcase: re-upload the file, or accept that uploads are session-scoped.
- Permanent fix: configure S3-compatible storage (`S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`; e.g. Cloudflare R2) on `vc2-api`; the API then streams files from the bucket under the same `/uploads/...` URL. See §12.

### 9.9 Support assistant gives short KB answers instead of LLM answers

- Expected live behaviour: `AI_PROVIDER=disabled` → deterministic built-in knowledge base, no external API calls or key needed.
- To enable a hosted LLM: set `AI_PROVIDER=openai`, `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY` on `vc2-api` (Groq or Gemini free key), save/redeploy, and test a VC2 question. If the provider errors/times out, the assistant falls back to the KB. To roll back, set `AI_PROVIDER=disabled`.
- If the assistant itself errors (500): check Render API logs and `POST /api/support/assistant` with a valid token; verify `/api/health`. In-memory rate limit is 40 assistant requests/min per user (returns 429) and resets on restart.

### 9.10 Support tickets / admin actions not working

- Check `PATCH /api/support/tickets/:id` with admin token; verify role is `admin` via `GET /api/auth/me`.
- If admin login returns role `user`, the database row role was changed or the DB was re-seeded incorrectly — inspect `users` table in Neon.
- Rate limit: 10 ticket creations per 10 min per user (in-memory, resets on restart).

### 9.11 Keep-alive workflow not running / API slow after idle

1. GitHub → repo → **Actions** → **Keep VC2 API awake**: check for green scheduled runs and whether the workflow is enabled.
2. Public repos: GitHub disables scheduled workflows after **60 days of no repository activity**. Click **Enable workflow** / run `workflow_dispatch`, or push a commit.
3. You can always trigger it manually: Actions → workflow → **Run workflow**.
4. Backup: add an external 5-minute monitor on `https://vc2-api.onrender.com/api/health` (UptimeRobot / cron-job.org).
5. Occasional cold starts (30–60 s) can still happen after Render restarts/maintenance even with keep-alive.

### 9.12 Deploy failed on Render

1. Read the build log in Render → service → Deploys → failed deploy.
2. Common causes: TypeScript/lint? (no TS; Vite build errors), missing `VITE_API_URL` (build still works but app points to wrong API), npm registry/network hiccup, Node version mismatch (static site has `NODE_VERSION=22`; API uses `engines: node >=18`), lockfile changes.
3. Reproduce locally:
   ```powershell
   npm install
   npm run lint
   npm run build
   cd server
   npm install
   node --check server.js
   ```
4. Fix, push to `main`, watch new deploy. If needed, use **Manual Deploy** or rollback to the last good deploy in Render.

### 9.13 Database schema errors after a code change (missing column / invalid enum value)

- `sequelize.sync()` does not alter existing tables. Add an idempotent statement to `server/utils/schemaPatches.js` (e.g. `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...`, `ALTER TYPE ... ADD VALUE IF NOT EXISTS ...`) and ensure `DB_SYNC_ON_START=true` in production (already true live). Push to `main`; the API applies patches at boot.
- If an enum value was added in the same boot script, it is applied as separate queries so subsequent statements can use it.

---

## 10. Maintenance and long-gap checklist

### 10.1 When returning after a long gap

- [ ] Run the 60-second check in §1.
- [ ] Render: both services Live, latest commit on `main` deployed, no failed deploys or billing warnings.
- [ ] Neon: project active, within free tier usage, data counts look right (7 vehicles, 6 drivers, 6 clients, 7 bookings, 19 trips from seed plus any additions).
- [ ] GitHub Actions: keep-alive enabled and recent runs green (re-enable if disabled after 60 days inactivity).
- [ ] Test both logins: User Login and Admin Login tabs; check admin-only Support tickets tab appears for admin only.
- [ ] Test one upload (receipt or damage photo) and remember it is ephemeral on Render free.
- [ ] Review security: rotate any secrets shared in chat; check no `.env`/secret files were committed (`git status`, `git log --stat`).
- [ ] Check `git status` locally and `git fetch origin` — keep `main` synced.

### 10.2 Routine checks before/after each change

```powershell
# Root
npm run lint
npm run build

# Server syntax checks
node --check server/controllers/authController.js
node --check server/models/User.js
node --check server/utils/schemaPatches.js
node --check server/seeders/seedData.js
node --check server/seeders/runSeed.js
node --check server/utils/supportKnowledge.js
node --check server/utils/localModel.js
node --check server/utils/aiSafety.js
```

Then commit/push and run live checks from §8.3. For auth/role changes also test the four portal combinations (user/admin × User/Admin tab) and admin-only endpoint protection.

### 10.3 Periodic housekeeping (monthly / quarterly)

- Check Render usage (free instance-hours) and Neon usage/limits.
- Review dependencies (`npm outdated` at root and in `server/`); update carefully and re-test.
- Check Render events/logs for repeated errors.
- Verify keep-alive workflow still enabled; optionally add external uptime monitor.
- Rotate secrets if they were exposed or if it has been a long time (see §13).
- Keep `CHANGELOG.md` updated with every meaningful change.

---

## 11. Local development quick start

Prerequisites: Node.js 20+ and PostgreSQL 14+ (local or any reachable PostgreSQL).

### Backend

```powershell
cd server
Copy-Item .env.example .env      # edit DB_* and JWT_SECRET
npm install
npm run seed                     # WARNING: drops/recreates all tables (destructive)
npm run dev                      # http://localhost:5000
```

### Frontend

```powershell
# from repository root
Copy-Item .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                      # http://localhost:3000
```

- If `VITE_API_URL` is removed, Vite proxies `/api` and `/uploads` to port 5000.
- Local uploads go to `server/uploads/` (git-ignored except `.gitkeep`).
- Login locally with the same demo accounts: `user@vc2fleet.com / User@123` (User tab) and `admin@vc2fleet.com / Admin@123` (Admin tab).
- Local AI (optional): install Ollama, `ollama pull qwen2.5:3b`, set `AI_PROVIDER=ollama` in `server/.env`; it needs ~2–4 GB RAM. Set `AI_PROVIDER=disabled` to use the deterministic KB only.

---

## 12. File uploads and optional persistent storage

- Upload types: JPG, JPEG, PNG, WEBP, PDF; max 5 MB (`server/middleware/uploadMiddleware.js`).
- Default storage: `server/uploads/` on local disk, served at `/uploads/<filename>`.
- On Render free, local disk is **ephemeral** — files are lost on restart/redeploy while DB rows keep their URLs.
- To persist uploads, create an S3-compatible bucket (e.g. Cloudflare R2) and set on `vc2-api`:
  - `S3_ENDPOINT` = `https://<account-id>.r2.cloudflarestorage.com`
  - `S3_REGION` = `auto`
  - `S3_BUCKET` = bucket name
  - `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` = bucket token credentials
  - optional `S3_FORCE_PATH_STYLE=false`
- The API switches to memory storage + S3 uploads automatically when all four required values are present and streams files back at the same `/uploads/<filename>` URL. No frontend or DB change needed.
- Old files already lost on local disk cannot be recovered by enabling S3; they must be re-uploaded.

---

## 13. Security and secrets

### 13.1 What is protected

- Passwords stored as bcrypt hashes (cost 10); API responses strip `password` via `publicUser()`.
- JWT tokens signed with `JWT_SECRET` (7-day expiry); `protect` middleware verifies token and loads the user.
- `adminOnly` middleware protects admin routes (support all-tickets list and ticket updates).
- Public registration creates normal `user` accounts only.
- Support assistant: input/output safety (`server/utils/aiSafety.js`) redacts secrets/PII, blocks injection/off-topic/harmful requests, never sends DB rows/user data to AI providers; only sanitized question + curated KB excerpts are sent when an external provider is enabled.
- CORS restricted to `CLIENT_ORIGIN` list; helmet enabled; uploads restricted by extension and size.
- No `.env` files or secrets are committed; `.gitignore` excludes env files, `node_modules`, `dist`, uploads (except `.gitkeep`).

### 13.2 Secrets that were shared in chat during setup — rotate them

During the original deployment setup, credentials were pasted into the chat. They are **not** in the repo or docs, but you should rotate/revoke them now:

- **Neon API key** (used to create/seed the DB): revoke in Neon account settings and create a new one only if needed.
- **Render API key** (used to create services/env vars): revoke in Render Account Settings → API Keys.
- **Cloudflare account ID/secret/token** (invalid and unused): revoke/delete if it exists; Cloudflare is not part of the current deployment.
- **Neon database password:** if you want to rotate it, reset `neondb_owner` password in Neon console → update `DB_PASSWORD` on Render `vc2-api` → save/redeploy → verify `/api/health/ready`. (Current live DB password was not exposed in git/docs.)
- **JWT_SECRET:** change to a new long random value on Render `vc2-api` → save/redeploy; this invalidates all existing sessions (users log in again).
- **Demo account passwords:** change in the database (bcrypt hash) or remove the accounts if using real data.

### 13.3 Rules for the future

- Never commit `.env`, tokens, API keys, DB passwords or connection strings. Use environment variables in Render/local `.env` only.
- Never paste real secrets into AI chats or support tickets. The support assistant is designed to redact them, but do not rely on it.
- Use the Neon SQL editor or a local script with env vars for DB admin tasks.
- If a secret is accidentally committed, rotate it immediately and remove it from history (git filter-repo / BFG) — public repo means it is compromised the moment it is pushed.
- The demo credentials are public by design for the showcase; do not store personal/real fleet data in this demo database.

---

## 14. Where to look — file map

| Area | Files |
|---|---|
| Login page (User/Admin tabs) | `src/pages/Login.jsx` |
| Auth context/service | `src/context/AuthContext.jsx`, `src/services/authService.js` |
| Auth API | `server/controllers/authController.js`, `server/routes/authRoutes.js`, `server/middleware/authMiddleware.js` |
| User model / roles | `server/models/User.js` |
| Schema patches | `server/utils/schemaPatches.js` |
| Seed data & credentials | `server/seeders/seedData.js`, `server/seeders/runSeed.js` |
| Server entry, CORS, health, shutdown, uploads | `server/server.js` |
| DB connection / SSL / sync flags | `server/config/database.js` |
| Upload storage (local/S3) | `server/utils/fileStorage.js`, `server/middleware/uploadMiddleware.js` |
| Support assistant KB / safety / model | `server/utils/supportKnowledge.js`, `server/utils/aiSafety.js`, `server/utils/supportAssistant.js`, `server/utils/localModel.js` |
| Support tickets/assistant API | `server/controllers/supportController.js`, `server/routes/supportRoutes.js`, `server/models/SupportTicket.js` |
| Support UI | `src/pages/Support.jsx`, `src/components/support/SupportAssistant.jsx` |
| Frontend pages/routes | `src/App.jsx`, `src/pages/` |
| API clients | `src/services/` |
| Deployment blueprint/guide | `render.yaml`, `docs/DEPLOYMENT.md`, `public/_redirects` |
| Keep-alive workflow | `.github/workflows/keep-alive.yml` |
| Full history | `CHANGELOG.md` |
| Interview explanation & Q&A | `InterviewPrep.md` |
| Architecture/API/schema details | `docs/PROJECT_DETAILS.md` (snapshot from commit `268faca`, partly updated later) |
| AI support design/checklist | `docs/AI_SUPPORT.md` |
| Manual QA checklist (older) | `docs/QA_TEST_CHECKLIST.md` |
| Project overview/setup | `README.md` |

---

## 15. Command cheat sheet

```powershell
# Git
git status --short --branch
git log --oneline -10
git fetch origin
git pull origin main

# Root (frontend)
npm run dev          # Vite dev server, port 3000
npm run lint
npm run build        # outputs dist/
npm run preview

# Server (cd server)
npm run dev          # nodemon API, port 5000
npm start            # plain node
npm run seed         # DESTRUCTIVE: drop/recreate schema + demo data
```

```powershell
# Live checks
Invoke-RestMethod https://vc2-api.onrender.com/api/health
Invoke-RestMethod https://vc2-api.onrender.com/api/health/ready
(Invoke-WebRequest -UseBasicParsing https://vc2-web.onrender.com/).StatusCode
```

```powershell
# Trigger keep-alive manually (if GitHub CLI is installed and authenticated)
gh workflow run keep-alive.yml --repo SatyanshuSatyam/VC2-VehicleCommandCenter-
```

---

## 16. Decision log (why things are the way they are)

- **Render Static Site instead of Cloudflare Pages:** the supplied Cloudflare key was rejected as invalid format; Render Static Site was available and managed with the Render account. Cloudflare Pages remains documented as Option B.
- **Neon region `aws-ap-southeast-1` (Singapore):** matches the Render API region (Singapore) for low latency; SSL required (`DB_SSL=true`).
- **Render free web service + GitHub Actions keep-alive:** avoids paid hosting; free service sleeps after ~15 min idle, so a 5-minute ping keeps it warm. Free tier is a showcase workaround, not an SLA.
- **`AI_PROVIDER=disabled` hosted:** local Ollama is not reachable from Render (needs 2–4 GB RAM; Render free has 512 MB) and no Groq/Gemini key was supplied. Deterministic KB assistant still answers VC2 questions and refuses off-topic requests. Adding a free provider key enables the LLM path.
- **Separate User Login and Admin Login tabs with server-side `portal` validation:** makes normal-user vs admin access explicit and prevents accidentally using admin credentials in the user flow (and vice versa). API compatibility is preserved when `portal` is omitted.
- **Role model `user` + `admin`:** replaced the old `operator` role; existing databases are patched idempotently (`schemaPatches.js`) and the live demo operator row was migrated to `user@vc2fleet.com / User@123`.
- **`DB_SYNC_ON_START=true` live:** lets the fresh Neon database create missing tables and apply idempotent schema patches on deploy without running destructive seeds.

---

## 17. Known limitations

See [CHANGELOG.md](CHANGELOG.md) → "Known limitations and possible future work" for the maintained list (ephemeral uploads, hosted AI disabled, in-memory rate limits, public demo creds, free-tier quotas, no automated test suite, no formal migrations, etc.).
