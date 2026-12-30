# Deployment Guide (Free Showcase Setup)

This guide deploys VC2 as a free portfolio showcase with all features working:

- **Frontend (React/Vite)** → Render Static Site (free, always-on CDN, no cold start) or Cloudflare Pages
- **API (Node/Express)** → Render Free Web Service (sleeps after 15 min idle; kept awake with a free uptime pinger / the included GitHub Actions workflow)
- **Database** → Neon Free PostgreSQL (SSL, doesn't expire; wakes in ~1 s after idle)
- **Support Assistant AI** → free OpenAI-compatible provider key (Groq or Gemini), or deterministic KB fallback
- **Uploads** → optional S3-compatible bucket (Cloudflare R2 / Backblaze B2 / S3) for persistence across restarts; otherwise local ephemeral disk

> Free tiers are fine for a showcase, not for real production users. Render free instances have ephemeral disks and spin down after inactivity unless pinged.

---

## 1. Create a Neon database

1. Sign up at <https://neon.tech> and create a project (PostgreSQL 16+).
2. Copy the connection details from the Neon dashboard:
   - Host (e.g. `ep-xxxx.us-east-2.aws.neon.tech`)
   - Port `5432`
   - Database (usually `neondb`)
   - User (usually `neondb_owner`)
   - Password
3. Use these for the Render environment variables below with `DB_SSL=true`.

## 2. Seed demo data into Neon (once)

The seed script creates all tables and inserts demo vehicles, drivers, clients, bookings, trips, expenses, EMI schedules and the two demo users. Run it **once**, before or right after the first API deploy:

```powershell
# PowerShell, from the repository root
cd server
$env:DB_HOST="ep-xxxx.us-east-2.aws.neon.tech"
$env:DB_PORT="5432"
$env:DB_NAME="neondb"
$env:DB_USER="neondb_owner"
$env:DB_PASSWORD="<neon-password>"
$env:DB_SSL="true"
npm run seed
```

`npm run seed` uses `sequelize.sync({ force: true })` and resets the schema, so do not run it while you have data you want to keep.

Demo logins created by the seed (two separate tabs on the Login page):

- User Login (normal user): `user@vc2fleet.com` / `User@123`
- Admin Login (admin permissions): `admin@vc2fleet.com` / `Admin@123`

Existing databases created with the older `operator` role are patched automatically on API start (`DB_SYNC_ON_START=true` / development): the `user` enum value is added, the column default becomes `user`, and any `operator` row becomes `user`.

## 3. Deploy the API on Render

### Option A — Blueprint (`render.yaml`)

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repo.
3. Render reads `render.yaml` and asks for the `sync: false` values:
   - `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` from Neon
   - `CLIENT_ORIGIN` = your frontend URL (set after step 4, e.g. `https://vc2-web.pages.dev`)
   - `AI_API_KEY` = your Groq/Gemini key (optional; leave empty to use the deterministic assistant)
   - `S3_*` values (optional; leave empty to use ephemeral local disk)
4. Deploy. The API will be at `https://<service-name>.onrender.com`.

### Option B — Manual web service

1. Render → **New → Web Service** → connect the repo.
2. Settings:
   - Root Directory: `server`
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free
   - Health Check Path: `/api/health`
3. Environment variables:

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DB_HOST` | Neon host |
| `DB_PORT` | `5432` |
| `DB_NAME` | Neon database |
| `DB_USER` | Neon user |
| `DB_PASSWORD` | Neon password |
| `DB_SSL` | `true` |
| `DB_SYNC_ON_START` | `true` (idempotent; creates any missing tables on startup) |
| `JWT_SECRET` | long random string (Render can generate one) |
| `JWT_EXPIRE` | `7d` |
| `CLIENT_ORIGIN` | frontend URL (comma-separated list allowed) |
| `AI_PROVIDER` | `openai` (or `disabled`) |
| `AI_API_KEY` | free Groq/Gemini key, optional |
| `AI_BASE_URL` | `https://api.groq.com/openai/v1` |
| `AI_MODEL` | `llama-3.3-70b-versatile` |

### AI assistant without Ollama

The local Ollama model (`qwen2.5:3b`) needs ~2–4 GB RAM and cannot run on Render's 512 MB free instance. Configure one of:

- **Free external provider (recommended for showcase):** get a free API key from [Groq](https://console.groq.com) (`AI_BASE_URL=https://api.groq.com/openai/v1`, `AI_MODEL=llama-3.3-70b-versatile`) or [Google AI Studio](https://aistudio.google.com) (`AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai`, `AI_MODEL=gemini-2.0-flash`), then set `AI_PROVIDER=openai` and `AI_API_KEY=...`. Only the sanitized question and curated KB excerpts are sent — never DB rows, user records, tokens, secrets or env values.
- **Deterministic fallback:** set `AI_PROVIDER=disabled`. The assistant still answers VC2 how-to/navigation/error questions from the built-in knowledge base and escalates the rest to support tickets.

### Zero-downtime-while-idle workaround (free Render)

Render Free spins a web service down after 15 minutes without traffic; the next request waits ~30–60 s for a cold start. Render's 750 free instance-hours/month is enough for a full month (744 h), so keep it awake with a free monitor:

1. **Included GitHub Actions workflow:** `.github/workflows/keep-alive.yml` pings `https://vc2-api.onrender.com/api/health` and `/api/health/ready` every 5 minutes. It runs automatically on the public repo; no extra account needed. You can also trigger it manually from the Actions tab.
2. **Or an external monitor:** create a free account at [UptimeRobot](https://uptimerobot.com) or [cron-job.org](https://cron-job.org) and add an HTTP(S) monitor for `https://<service-name>.onrender.com/api/health` every **5 minutes**.
3. Optional readiness check: `/api/health/ready` also pings PostgreSQL.

This is a free-tier workaround, not an SLA; if Render restarts the instance there can still be a brief cold start. Persistent local disk files on Render Free are ephemeral and are lost on redeploy/restart.

### Optional: persistent uploads (Cloudflare R2 / S3-compatible)

Receipts and damage photos work out of the box on ephemeral local disk. To keep them across restarts/redeploys:

1. Create an S3-compatible bucket (e.g. Cloudflare R2 → create bucket → API token with Object Read & Write).
2. Set on Render:
   - `S3_ENDPOINT` = `https://<account-id>.r2.cloudflarestorage.com`
   - `S3_REGION` = `auto`
   - `S3_BUCKET` = bucket name
   - `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` = token credentials
3. The API stores files under the same `/uploads/<filename>` URLs and streams them back, so no frontend or DB changes are needed.

## 4. Deploy the frontend

### Option A — Render Static Site (used by the current showcase deployment)

1. Render → **New → Static Site** → connect this repository (`main` branch).
2. Settings:
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Environment variables:
     - `VITE_API_URL` = `https://vc2-api.onrender.com/api`
     - `VITE_APP_NAME` = `VC2 Vehicle Command Center`
     - `NODE_VERSION` = `22`
3. Add a rewrite rule so SPA routes work on refresh: `/*` → `/index.html` (Rewrite).
4. Deploy. The frontend will be at `https://vc2-web.onrender.com`.
5. Set the API's `CLIENT_ORIGIN` to `https://vc2-web.onrender.com` (comma-separated list allowed).

### Option B — Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select this repository and configure:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable `VITE_API_URL` = `https://<service-name>.onrender.com/api`
   - Environment variable `NODE_VERSION` = `22`
3. Deploy. SPA routing fallback is included via `public/_redirects`.
4. Copy the Pages URL (e.g. `https://vc2-web.pages.dev`).
5. In Render, set `CLIENT_ORIGIN` to that exact URL (no trailing slash) and let the API redeploy.

Visit the frontend URL, log in with the demo credentials, and verify vehicles, trips, expenses (receipt upload), damage photos, support assistant and support tickets.

> If you later attach a custom domain, add it to `CLIENT_ORIGIN` (comma-separated) and redeploy the API.

## 5. Post-deploy checklist

- [ ] `GET https://<service-name>.onrender.com/api/health` returns `{"status":"ok",...}`
- [ ] `GET https://<service-name>.onrender.com/api/health/ready` returns `{"status":"ok","db":"up",...}`
- [ ] Login works with demo credentials; response `user` does **not** include a password field
- [ ] Frontend loads and routes (refresh on `/vehicles` works)
- [ ] Dashboard, vehicles, bookings, trips, expenses with receipt upload, damage log photo upload work
- [ ] Support assistant answers a VC2 question and refuses an off-topic question (e.g. "tell me a joke")
- [ ] Support ticket creation and admin status update work
- [ ] Uptime pinger is configured for `/api/health` every 5 minutes
- [ ] `.env` files are not committed and no secrets appear in the repo

## Notes / limitations of the free showcase setup

- In-memory rate limits (assistant 40/min, tickets 10/10min) reset on every Render restart and are per-instance.
- Support tickets and all other data live in Neon, so they persist across restarts.
- Render free cold starts can occur after service restarts even with a pinger.
- Local Ollama remains the recommended setup for local development (`AI_PROVIDER=ollama`, `qwen2.5:3b`).
