# VC2 — Vehicle Command Center

## Complete Project Detail Document

> Snapshot of the repository on branch `raja` at commit `268faca` (pushed to `origin/raja`).
> `.env` files, `node_modules`, `dist`, and uploaded receipts are intentionally not committed.

---

## Contents

1. [What the project is](#1-what-the-project-is)
2. [Tech stack and versions](#2-tech-stack-and-versions)
3. [Repository structure and tracked files](#3-repository-structure-and-tracked-files)
4. [Environment variables](#4-environment-variables)
5. [Setup, scripts and demo credentials](#5-setup-scripts-and-demo-credentials)
6. [Database schema](#6-database-schema)
7. [Business logic and formulas](#7-business-logic-and-formulas)
8. [Backend architecture, middleware and security](#8-backend-architecture-middleware-and-security)
9. [Complete API reference](#9-complete-api-reference)
10. [Frontend architecture and pages](#10-frontend-architecture-and-pages)
11. [Seed data](#11-seed-data)
12. [Verification and QA performed](#12-verification-and-qa-performed)
13. [Git and remote state](#13-git-and-remote-state)
14. [What was changed/fixed in the final commit](#14-what-was-changedfixed-in-the-final-commit-268faca)
15. [Known limitations, risks and notes](#15-known-limitations-risks-and-notes)

---

## 1. What the project is

VC2 (Vehicle Command Center) is a fleet-operations and vehicle-rental management web application for a small Indian fleet. It replaces an Excel driver logbook with a database-backed app for:

- Fleet vehicles and their loan/EMI schedules
- Drivers, licence expiry, standard/overtime pay rates
- Clients/customers (corporate, railway, hotel, individual)
- Rental bookings/contracts (`daily`, `monthly`, `per-km`)
- Trips / digital logbook with odometer, duration, earnings and driver cost
- Expenses (fuel, servicing, repair, insurance, tyre, EMI, driver payment, other) with optional receipt uploads
- EMI installments: generated schedules, overdue tracking, mark-as-paid
- Dashboard and analytics: revenue vs expenses, per-vehicle break-even/profitability, top earners

Seed data models a 7-car Toyota fleet in Gujarat with demo activity in **March 2026**.

---

## 2. Tech stack and versions

### Frontend (repository root)

| Package | Version |
|---|---|
| React / React DOM | `^19.2.4` |
| Vite | `^8.0.1` |
| `@vitejs/plugin-react` | `^6.0.1` |
| MUI Material / Icons | `^9.0.0` |
| Emotion React / Styled | `^11.14.0` / `^11.14.1` |
| React Router DOM | `^7.14.0` |
| Axios | `^1.15.0` |
| Chart.js / react-chartjs-2 | `^4.5.1` / `^5.3.1` |
| date-fns | `^4.1.0` |
| react-hot-toast | `^2.6.0` |
| Tailwind CSS / `@tailwindcss/vite` | `^4.2.2` — installed but **not wired** in `vite.config.js` or CSS |
| ESLint + React Hooks/Refresh plugins | `^9.39.4`, `^7.0.1`, `^0.5.2` |

- UI is built with **MUI + custom CSS variables**, not Tailwind.
- Fonts loaded from Google Fonts: **Rajdhani** (headings) and **DM Sans** (body).
- `vite.config.js`: dev server on port `3000`, proxies `/api` and `/uploads` to `http://localhost:5000`.

### Backend (`server/`)

| Package | Version |
|---|---|
| Node.js | 20+ required |
| Express | `^4.18.2` |
| Sequelize | `^6.35.2` |
| PostgreSQL driver: `pg`, `pg-hstore` | `^8.11.3`, `^2.3.4` |
| bcryptjs | `^2.4.3` |
| jsonwebtoken | `^9.0.2` |
| multer | `^1.4.5-lts.1` |
| helmet | `^7.1.0` |
| cors | `^2.8.5` |
| morgan | `^1.10.0` |
| dotenv | `^16.4.5` |
| nodemon / sequelize-cli (dev) | `^3.0.2` / `^6.6.2` |

- Backend is **CommonJS** (`require`); frontend is **ES modules**.
- Database: **PostgreSQL 14+** (verified locally against PostgreSQL 16.2 in a temp folder).

---

## 3. Repository structure and tracked files

```text
VC2(VehicleCommandCenter)/
├─ .env.example                 Frontend env template
├─ .gitignore
├─ README.md
├─ DRIVER LOGBOOK UPDATED.xlsx   Tracked reference spreadsheet
├─ Fleet_Management_Complete_Guide_POSTGRESQL.md   Tracked reference guide
├─ eslint.config.js
├─ index.html
├─ package.json / package-lock.json
├─ vite.config.js
├─ docs/
│  ├─ PROJECT_DETAILS.md         This document
│  └─ QA_TEST_CHECKLIST.md       Manual checklist (partly outdated — see §15)
├─ public/
│  ├─ favicon.svg
│  └─ icons.svg
├─ src/
│  ├─ App.jsx                    Theme, routes, auth guard, providers
│  ├─ main.jsx
│  ├─ index.css                  CSS variables + Google Fonts
│  ├─ components/
│  │  ├─ charts/                 IncomeExpenseChart.jsx, BreakEvenChart.jsx
│  │  ├─ common/                 DataTable, MetricCard, LoadingSpinner, ConfirmDialog
│  │  ├─ forms/                  VehicleForm, DriverForm, ClientForm, BookingForm,
│  │  │                          TripForm, ExpenseForm, EMIPaymentForm
│  │  └─ layout/                 Layout, Navbar, Sidebar
│  ├─ context/                   AuthContext.jsx, FleetContext.jsx
│  ├─ pages/                     Login, Dashboard, Analytics, Vehicles, Drivers,
│  │                             Clients, Bookings, Trips, Expenses, EMIPayments
│  ├─ services/                  api.js + one service per resource
│  └─ utils/                     constants.js, formatters.js, helpers.js, validators.js
└─ server/
   ├─ .env.example               Backend env template
   ├─ .sequelizerc               Points sequelize-cli at config/models/seeders/migrations
   ├─ package.json / package-lock.json
   ├─ server.js                  Express app entry point
   ├─ config/database.js         Sequelize connection + connectDB()
   ├─ controllers/               9 controllers
   ├─ middleware/                authMiddleware, errorMiddleware, uploadMiddleware
   ├─ models/                    8 models + index.js associations
   ├─ routes/                    9 routers
   ├─ seeders/                   runSeed.js, seedData.js
   ├─ utils/                     calculations, dateHelpers, validators
   ├─ migrations/                Empty (schema managed by sync/seed)
   └─ uploads/                   Runtime receipts dir; only .gitkeep tracked
```

Ignored locally: `.env`, `server/.env`, `node_modules`, `dist/`, `server/uploads/*` (except `.gitkeep`), logs, editor files.

---

## 4. Environment variables

### Frontend — `.env` (template `.env.example`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=VC2 Vehicle Command Center
```

- `VITE_API_URL` is used as Axios `baseURL`. If omitted, Axios uses `/api`, which Vite proxies to port 5000 along with `/uploads`.
- `VITE_APP_NAME` is present in the template but not referenced in app code.

### Backend — `server/.env` (template `server/.env.example`)

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=vc2_fleet
DB_USER=vc2_user
DB_PASSWORD=change_me

JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRE=7d
```

Real `.env` files exist locally and are git-ignored. Use strong values in production.

---

## 5. Setup, scripts and demo credentials

### Prerequisites

- Node.js 20+
- PostgreSQL 14+

### 1. Database

```sql
CREATE USER vc2_user WITH PASSWORD 'vc2_secure_password';
CREATE DATABASE vc2_fleet OWNER vc2_user;
```

Use matching credentials in `server/.env`.

### 2. Backend

```bash
cd server
copy .env.example .env      # Windows; use cp on macOS/Linux
npm install
npm run seed                # WARNING: force-syncs and wipes/recreates all tables
npm run dev                 # http://localhost:5000
```

### 3. Frontend (from repository root)

```bash
copy .env.example .env
npm install
npm run dev                 # http://localhost:3000
```

### Scripts

| Location | Script | Action |
|---|---|---|
| Root | `npm run dev` | Vite dev server on port 3000 |
| Root | `npm run build` | Vite production build into `dist/` |
| Root | `npm run lint` | ESLint over the repo |
| Root | `npm run preview` | Preview production build |
| `server/` | `npm run dev` | Nodemon API server |
| `server/` | `npm start` | Plain Node API server |
| `server/` | `npm run seed` | Recreate schema + demo data (destructive) |

### Demo login credentials

| Role | Login tab | Email | Password |
|---|---|---|---|
| Normal user | User Login | `user@vc2fleet.com` | `User@123` |
| Admin | Admin Login | `admin@vc2fleet.com` | `Admin@123` |

### Live local instance used for verification

- Temporary PostgreSQL 16.2 on `127.0.0.1:55432`
- API at `http://localhost:5000` (health check returns `status: ok`)
- Frontend at `http://localhost:3000` (returns HTTP 200)
- Seeded with the clean demo dataset described in §11.

These processes live outside the repository in a temp folder and are only for local viewing/verification.

---

## 6. Database schema

All tables use Sequelize with `timestamps: true` (`createdAt`, `updatedAt`) and auto-increment integer `id` primary keys unless noted. PostgreSQL stores `DECIMAL` values as strings in JSON.

### 6.1 `users` — model `User`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | auto-increment |
| `username` | STRING | required, unique, lowercased by setter |
| `email` | STRING | required, unique, `isEmail` validation, lowercased |
| `password` | STRING | required, length 6–100, bcrypt hash |
| `role` | ENUM(`admin`,`user`) | default `user` |

- Default scope excludes `password`.
- Scope `withPassword` returns all attributes.
- Hooks: `beforeCreate` hashes password with bcrypt cost 10; `beforeUpdate` re-hashes when password changed.
- Instance methods: `comparePassword(plain)`, `generateJWT()` → signs `{ id, role }` with `JWT_SECRET`, expires with `JWT_EXPIRE`.

### 6.2 `vehicles` — model `Vehicle`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `registrationNumber` | STRING(20) | required, unique, uppercased |
| `model` | STRING | required |
| `year` | INTEGER | required |
| `color` | STRING(30) | optional |
| `seatingCapacity` | INTEGER | default 7, min 1, max 50 |
| `fuelType` | ENUM(`petrol`,`diesel`,`hybrid`,`electric`) | default `diesel` |
| `purchaseDate` | DATEONLY | required |
| `purchasePrice` | DECIMAL(12,2) | required |
| `currentOdometer` | DECIMAL(10,2) | default 0 |
| `status` | ENUM(`available`,`rented`,`maintenance`) | default `available` |
| `hasEmi` | BOOLEAN | default false |
| `emiLoanAmount` | DECIMAL(12,2) | |
| `emiInterestRate` | DECIMAL(5,2) | annual % |
| `emiTenureMonths` | INTEGER | |
| `emiMonthlyInstallment` | DECIMAL(10,2) | calculated by controller |
| `emiStartDate` | DATEONLY | |
| `emiPaidInstallments` | INTEGER | default 0 (used by seed; not auto-updated by payments) |
| `notes` | TEXT | |

- Indexes: `status`, `registrationNumber`.
- Hook `beforeValidate`: if `hasEmi` is true, loan amount, interest rate, tenure and start date are all required; error carries `statusCode = 400`.

### 6.3 `drivers` — model `Driver`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `name` | STRING | required |
| `phone` | STRING(15) | required |
| `licenseNumber` | STRING(20) | required, unique, uppercased |
| `licenseExpiry` | DATEONLY | optional in model/API |
| `address` | TEXT | |
| `standardRate` | DECIMAL(10,2) | required, INR/hour |
| `overtimeRate` | DECIMAL(10,2) | required, INR/hour |
| `standardHours` | INTEGER | default 12 |
| `status` | ENUM(`available`,`on-trip`,`off-duty`) | default `available` |

- Hook `beforeValidate`: `overtimeRate >= standardRate`, otherwise 400.

### 6.4 `clients` — model `Client`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `name` | STRING | required |
| `phone` | STRING(15) | required |
| `email` | STRING | optional, unique, `isEmail`, lowercased |
| `address` | TEXT | |
| `gstNumber` | STRING(15) | optional, uppercased |
| `vendorType` | STRING(100) | e.g. Railway, Corporate, Hotel, Individual |

### 6.5 `bookings` — model `Booking` (rental contract)

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `bookingNumber` | STRING(20) | unique, required; auto-generated |
| `vehicleId` | INTEGER FK → `vehicles.id` | required |
| `clientId` | INTEGER FK → `clients.id` | required |
| `rentalType` | ENUM(`monthly`,`daily`,`per-km`) | required |
| `rate` | DECIMAL(10,2) | required |
| `startDate` | DATEONLY | required |
| `endDate` | DATEONLY | optional |
| `status` | ENUM(`active`,`completed`,`cancelled`) | default `active` |
| `advancePayment` | DECIMAL(10,2) | default 0 |
| `notes` | TEXT | |

- Hook `beforeValidate`: generates `bookingNumber = 'BK' + Date.now() + random(0–999)` when missing.

### 6.6 `trips` — model `Trip` (digital logbook row)

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `tripNumber` | STRING(20) | unique, required; auto-generated |
| `bookingId` | INTEGER FK → `bookings.id` | required |
| `driverId` | INTEGER FK → `drivers.id` | optional |
| `journeyFrom`, `journeyTo` | STRING(255) | |
| `startDateTime` | DATE | required |
| `endDateTime` | DATE | required to complete |
| `durationHours` | DECIMAL(10,2) | auto-calculated |
| `overtimeHours` | DECIMAL(10,2) | default 0 |
| `startOdometer` | DECIMAL(10,2) | required |
| `endOdometer` | DECIMAL(10,2) | |
| `distanceKm` | DECIMAL(10,2) | auto-calculated |
| `earnings` | DECIMAL(10,2) | auto-calculated |
| `driverCost` | DECIMAL(10,2) | auto-calculated |
| `status` | ENUM(`ongoing`,`completed`) | default `ongoing` |
| `notes` | TEXT | |

- Indexes: `bookingId`, `driverId`, `status`.
- Hook `beforeValidate`: generates `tripNumber = 'TR' + Date.now() + random(0–999)` when missing; if `endOdometer` provided it must be greater than `startOdometer` (400).

### 6.7 `expenses` — model `Expense`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `vehicleId` | INTEGER FK → `vehicles.id` | required |
| `tripId` | INTEGER FK → `trips.id` | optional |
| `category` | ENUM(`fuel`,`servicing`,`repair`,`insurance`,`driver-payment`,`tyre`,`emi`,`other`) | required |
| `amount` | DECIMAL(10,2) | required, min 0 model validation |
| `fuelLitres` | DECIMAL(8,2) | fuel only |
| `fuelPricePerLitre` | DECIMAL(8,2) | |
| `date` | DATEONLY | required |
| `description` | TEXT | required |
| `invoiceNumber` | STRING(50) | |
| `receiptUrl` | STRING | `/uploads/<filename>` |
| `vendor` | STRING | |

- Indexes: `vehicleId + date`, `category`, `tripId`.

### 6.8 `emi_payments` — model `EMIPayment`

| Field | Type | Rules / defaults |
|---|---|---|
| `id` | INTEGER PK | |
| `vehicleId` | INTEGER FK → `vehicles.id` | required |
| `installmentNumber` | INTEGER | required |
| `amount` | DECIMAL(10,2) | required |
| `dueDate` | DATEONLY | required |
| `paidDate` | DATEONLY | optional |
| `status` | ENUM(`pending`,`paid`,`overdue`) | default `pending` |
| `transactionId` | STRING(100) | optional |

- Unique index on `(vehicleId, installmentNumber)`; index on `dueDate`.
- Hook `beforeUpdate`: if `paidDate` changed to a truthy value, status becomes `paid`.

### 6.9 Associations and delete rules (`server/models/index.js`)

| Parent | Child | FK / alias | `onDelete` |
|---|---|---|---|
| Vehicle | Booking | `vehicleId` / `bookings` | `RESTRICT` |
| Vehicle | Expense | `vehicleId` / `expenses` | `CASCADE` |
| Vehicle | EMIPayment | `vehicleId` / `emiPayments` | `CASCADE` |
| Driver | Trip | `driverId` / `trips` | `SET NULL` |
| Client | Booking | `clientId` / `bookings` | `RESTRICT` |
| Booking | Trip | `bookingId` / `trips` | `CASCADE` |
| Trip | Expense | `tripId` / `expenses` | `SET NULL` |

BelongsTo aliases: `Booking.vehicle`, `Booking.client`, `Trip.booking`, `Trip.driver`, `Expense.vehicle`, `Expense.trip`, `EMIPayment.vehicle`.

Controller-level guards add extra behavior on top of these constraints (see §7 and §9).

---

## 7. Business logic and formulas

All calculation helpers live in `server/utils/calculations.js` and `server/utils/dateHelpers.js`.

### 7.1 Date helpers

- `getDaysBetween(s, e) = Math.ceil((e - s) / 86,400,000)` — partial days count as a full day.
- `getHoursBetween(s, e) = (e - s) / 3,600,000` — fractional hours.
- `addMonths`, `toDateStr`, `isAfterHour` also exist.

### 7.2 Trip earnings by rental type

Given a booking (`rentalType`, `rate`) and a trip:

| Rental type | Formula |
|---|---|
| `daily` | `days = ceil((end - start) / 1 day) || 1`; earnings = `days * rate` |
| `monthly` | `days = ceil((end - start) / 1 day)`; earnings = `(days / 30) * rate` |
| `per-km` | earnings = `distanceKm * rate` |

All results rounded to 2 decimals.

Because `getDaysBetween` uses `ceil`, any part-day trip (e.g., 12 hours) counts as 1 day. For a monthly contract, one such trip earns `rate / 30`; three trips in the seed earn `3 × rate / 30`.

### 7.3 Driver cost

```text
totalHours   = (endDateTime - startDateTime) in hours
limit        = driver.standardHours || 12
overtime     = totalHours > limit ? totalHours - limit : 0
endHour      = local hour of endDateTime (0–23)

if endHour >= 22 and overtime == 0:
    overtime = 1

standardHours = totalHours - overtime
driverCost    = round2(standardHours * standardRate + overtime * overtimeRate)
```

- The post-22:00 rule adds 1 overtime hour only when no overtime was already recorded.
- Because it checks `endHour >= 22`, trips ending after midnight (hour 0) do not trigger the special rule.
- A sub-1-hour trip ending 22:00+ could mathematically produce negative "standard" hours; not guarded.
- `overtimeHours` is rounded to 2 decimals and stored on the trip.

### 7.4 EMI calculation

Standard reducing-balance EMI:

```text
P = loanAmount, N = tenureMonths, R = annualRate / 12 / 100
if R == 0: EMI = P / N
else:      EMI = P * R * (1 + R)^N / ((1 + R)^N - 1)
```

Rounded to 2 decimals.

### 7.5 EMI schedule generation

For a vehicle with `hasEmi = true`:

- For `i = 1..emiTenureMonths`, create an `EMIPayment`:
  - `vehicleId`
  - `installmentNumber = i`
  - `amount = emiMonthlyInstallment`
  - `dueDate = emiStartDate + (i - 1) months` (using `setMonth`, formatted `YYYY-MM-DD`)
- On vehicle create: installment is calculated and vehicle + schedule are created inside one transaction.
- On vehicle update when any EMI field is submitted:
  - If any installment is already `paid`:
    - Changing loan amount, interest rate, tenure or start date → `400: EMI terms cannot be changed after installments have been paid`.
    - Disabling EMI (`hasEmi=false`) → same 400.
    - Otherwise the update is allowed without rebuilding.
  - If no installment is paid:
    - Existing schedule is deleted and rebuilt from the merged terms.
    - If EMI stays/will be enabled, all four terms must exist, installment is recalculated, vehicle updated and schedule bulk-created in a transaction.

### 7.6 Profitability and break-even

- Per vehicle:
  - `netProfit = totalEarnings - totalExpenses - emiPaid`
  - `profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0`
- `totalEarnings` only includes `completed` trips joined through bookings to that vehicle.
- `totalExpenses` includes **all** expenses rows for that vehicle, including trip-linked driver-payment expenses.
- `emiPaid` only sums EMI rows with `status = 'paid'`.
- Break-even remaining per vehicle:
  - `purchasePrice - (totalEarnings - totalExpenses - emiPaid)`
  - Equivalent to `purchasePrice - netProfit`; lower/negative means closer to or past break-even.

### 7.7 Lifecycle rules

**Starting a trip**
- Booking must exist and have `status = 'active'`.
- Booking must not already have an `ongoing` trip.
- Optional driver must exist and have `status = 'available'`.
- Trip created with `status = 'ongoing'`.
- Driver set to `on-trip`; vehicle set to `rented`.
- All inside one transaction.

**Completing a trip**
- Trip must be `ongoing`.
- `endDateTime` defaults to current time if omitted.
- `endOdometer` must be finite and greater than start odometer; otherwise 400.
- Computes `distanceKm`, `durationHours`, `earnings`, `driverCost`, `overtimeHours`.
- Trip updated to `completed`.
- Vehicle odometer becomes `max(currentOdometer, endOdometer)`; vehicle status becomes `available`.
- Driver status becomes `available` if assigned.
- If `driverCost > 0`, an expense row is auto-created:
  - category `driver-payment`
  - linked to vehicle and trip
  - date = end date
  - description `Driver payment – <tripNumber>`

**Updating a trip**
- Editable fields: `journeyFrom`, `journeyTo`, `notes`, `startDateTime`, `startOdometer`, `endOdometer`, `driverId`.
- If trip is already completed, changing values recalculates distance, duration, earnings, driver cost/overtime.
- Driver reassignment releases the old driver and assigns the new one with appropriate status (`on-trip` if trip ongoing, otherwise `available`).
- Note: updating a completed trip does **not** update the previously auto-created driver-payment expense.

**Deleting a trip**
- If ongoing: vehicle and assigned driver are released back to `available`.
- All expenses linked to the trip are deleted.
- Trip is deleted, in a transaction.

**Deleting a booking**
- 404 if not found.
- Blocked with 400 if any of its trips is `ongoing`.
- Otherwise deletes trip-linked expenses, all its trips, then the booking, in a transaction.

**Deleting a vehicle/client**
- Blocked with 400 if any booking references them.

**Deleting a driver**
- Blocked with 400 if driver status is `on-trip`.
- Otherwise all their trips are kept but `driverId` is set to `null`, then driver is deleted, in a transaction.

**Vehicle and driver statuses are otherwise manually editable from forms.**

---

## 8. Backend architecture, middleware and security

### Request pipeline (`server/server.js`)

1. Load `.env` with `dotenv`.
2. Create `server/uploads` if missing.
3. `express.json()` and `express.urlencoded({ extended: true })`.
4. `cors({ origin: CLIENT_ORIGIN || 'http://localhost:3000', credentials: true })`.
5. `helmet({ crossOriginResourcePolicy: false })` so uploaded receipts can be loaded by the frontend.
6. `morgan('dev')` request logging.
7. Static serving: `/uploads` → `server/uploads`.
8. Mount routers:
   - `/api/auth`, `/api/vehicles`, `/api/drivers`, `/api/clients`, `/api/bookings`, `/api/trips`, `/api/expenses`, `/api/emi`, `/api/analytics`
9. `GET /api/health` → `{ status:'ok', app:'VC2 Vehicle Command Center', ts }`.
10. 404 handler → `{ success:false, message:'Route not found' }`.
11. Central error middleware.
12. `connectDB().then(() => app.listen(PORT))` — API only starts listening after PostgreSQL authenticates; failed connection logs and exits.

### Database connection (`server/config/database.js`)

- Sequelize PostgreSQL connection using `DB_*` env vars with defaults: `localhost:5432`, database `vc2_fleet`, user `vc2_user`, empty password.
- Connection pool: `max 5`, `min 0`, `acquire 30000`, `idle 10000`.
- SQL logging only when `NODE_ENV === 'development'`.
- On successful connect, if `NODE_ENV === 'development'`, runs `sequelize.sync()` (creates missing tables; does not alter existing tables).

### Authentication (`server/middleware/authMiddleware.js`)

- `protect`:
  - Reads `Authorization: Bearer <token>`.
  - Missing token → 401 `Not authorised – no token`.
  - Verifies JWT with `JWT_SECRET`, loads user by decoded `id` into `req.user`.
  - Invalid/expired → 401 `Invalid or expired token`.
- `adminOnly` exists (returns 403 if `req.user.role !== 'admin'`) but is **not currently applied to any route**.

### Upload middleware (`server/middleware/uploadMiddleware.js`)

- Multer disk storage into `server/uploads`.
- Filename: `Date.now() + '-' + originalname.replace(/[^a-zA-Z0-9._-]/g, '_')`.
- Allowed extensions: `.jpeg`, `.jpg`, `.png`, `.webp`, `.pdf` (extension regex; not MIME sniffing on server).
- Max file size: **5 MB**.
- Invalid extension error carries `statusCode = 400`.
- Used as `upload.single('receipt')` on expense create and update.
- Static URL stored on expense: `/uploads/<filename>`.

### Error handler mapping (`server/middleware/errorMiddleware.js`)

| Error condition | HTTP status | Message |
|---|---|---|
| Error with custom `statusCode` | that code | `err.message` |
| `SequelizeUniqueConstraintError` | 400 | `Duplicate: <field> already exists` |
| `SequelizeValidationError` | 400 | joined validation messages |
| `SequelizeForeignKeyConstraintError` | 400 | `This record is still referenced by other data and cannot be changed or deleted` |
| `SequelizeDatabaseError` | 400 | `Invalid data supplied` in production; raw message otherwise |
| `JsonWebTokenError` | 401 | `Invalid token` |
| `TokenExpiredError` | 401 | `Session expired – please sign in again` |
| Multer `LIMIT_FILE_SIZE` | 400 | `File is too large (max 5MB)` |
| Unknown | 500 | `err.message`, masked to `Internal Server Error` in production |

Responses use `{ success: false, message }`; server logs `VC2 Error: <message>`.

> **Security finding:** `POST /api/auth/login` currently returns the full user instance including the bcrypt `password` hash because the `withPassword` scope loads it and the controller serializes `user` directly. This was confirmed against the running API. Register uses the same response pattern. The frontend ignores the field, but the API should strip it before returning. Also public `/register` and unused `adminOnly` mean any authenticated user has full write access.

---

## 9. Complete API reference

Base URL: `http://localhost:5000/api`
All endpoints except `POST /auth/register`, `POST /auth/login`, and `GET /health` require header `Authorization: Bearer <token>`.

There are **46 router endpoints + 1 health endpoint = 47**.

### 9.1 Auth — `/api/auth`

| Method | Path | Auth | Request | Behavior / responses |
|---|---|---|---|---|
| POST | `/register` | Public | `username`, `email`, `password` | Duplicate email → 400; creates user with default role `user`, returns `201 { success, token, user }` |
| POST | `/login` | Public | `email`, `password`, optional `portal` (`user` or `admin`) | Invalid → 401 `Invalid credentials`; wrong portal for role → 403; returns `{ success, token, user }` (password hash stripped) |
| GET | `/me` | Bearer | — | Returns `{ success, user }` (password hash stripped) |

### 9.2 Vehicles — `/api/vehicles`

| Method | Path | Request | Behavior / responses |
|---|---|---|---|
| GET | `/` | — | All vehicles ordered `model ASC`; `{ success, count, data }` |
| GET | `/profitability` | — | Per-vehicle earnings/expenses/paid EMI via CTE query + computed `netProfit`, `profitMargin`; ordered by model |
| GET | `/:id` | — | Vehicle with `emiPayments` ordered by installment number; 404 if missing |
| POST | `/` | Vehicle fields | Picks allowed fields; if `hasEmi`, calculates installment and creates vehicle + EMI schedule in a transaction; `201` |
| PUT | `/:id` | Partial vehicle fields | 404 if missing; EMI-term rules from §7.5; updates vehicle and possibly rebuilds schedule in a transaction |
| DELETE | `/:id` | — | 404 if missing; 400 if bookings reference vehicle; otherwise deletes (expenses/EMI cascade) |

Allowed create/update fields: `registrationNumber`, `model`, `year`, `color`, `seatingCapacity`, `fuelType`, `purchaseDate`, `purchasePrice`, `currentOdometer`, `status`, `notes`, `hasEmi`, `emiLoanAmount`, `emiInterestRate`, `emiTenureMonths`, `emiStartDate`, `emiPaidInstallments`. Empty strings are converted to `null`. `emiMonthlyInstallment` is server-calculated, not accepted from client.

### 9.3 Drivers — `/api/drivers`

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | — | Ordered `name ASC` |
| GET | `/:id` | — | Includes up to 10 most recent trips; 404 if missing |
| POST | `/` | Driver fields | 201; validates OT ≥ standard via hook, unique licence |
| PUT | `/:id` | Partial fields | 404 if missing; updates |
| DELETE | `/:id` | — | 404; 400 if `status === 'on-trip'`; otherwise transaction nulls trips' `driverId` and deletes driver |

Fields: `name`, `phone`, `licenseNumber`, `licenseExpiry`, `address`, `standardRate`, `overtimeRate`, `standardHours`, `status`.

### 9.4 Clients — `/api/clients`

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | — | Ordered `name ASC` |
| GET | `/:id` | — | Includes bookings; 404 if missing |
| POST | `/` | Client fields | 201 |
| PUT | `/:id` | Partial fields | 404 if missing |
| DELETE | `/:id` | — | 404; 400 if bookings exist; otherwise deletes |

Fields: `name`, `phone`, `email`, `address`, `gstNumber`, `vendorType`.

### 9.5 Bookings — `/api/bookings`

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | Query: `status`, `vehicleId`, `clientId` | Filters; includes `vehicle` and `client`; ordered `startDate DESC` |
| GET | `/:id` | — | Includes `vehicle`, `client`, `trips`; 404 if missing |
| POST | `/` | `vehicleId`, `clientId`, `rentalType`, `rate`, `startDate` required; optional `endDate`, `status`, `advancePayment`, `notes` | Missing required → 400; auto booking number; defaults: status `active`, advance 0, endDate null; 201 |
| PUT | `/:id` | Partial allowed fields | 404; changing `vehicleId` when trips exist → 400 `Cannot change the vehicle – this booking already has trips recorded`; updates |
| DELETE | `/:id` | — | Transaction; 404; 400 if any ongoing trip; deletes linked expenses + trips + booking; returns `{ success, message, data }` |

### 9.6 Trips — `/api/trips`

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | Query: `status`, `vehicleId` | Includes booking → vehicle, and driver; filtered by booking's vehicle when `vehicleId` given; ordered `startDateTime DESC` |
| GET | `/:id` | — | Includes booking+vehicle and driver; 404 |
| POST | `/` | `bookingId`, `startDateTime`, `startOdometer` required; optional `driverId`, `journeyFrom`, `journeyTo`, `notes` | Transaction; checks active booking, no existing ongoing trip, available driver; sets driver `on-trip`, vehicle `rented`; returns 201 with includes |
| PUT | `/:id/complete` | `endOdometer` required; optional `endDateTime`, `notes` | 404; 400 if not ongoing; validates odometer/time; computes financials; releases vehicle/driver; creates driver-payment expense if cost > 0; returns updated trip |
| PUT | `/:id` | Editable fields per §7.7 | Transaction; 404; recalculates completed trips; handles driver reassignment/status flags |
| DELETE | `/:id` | — | Transaction; 404; releases vehicle/driver if ongoing; deletes linked expenses; deletes trip |

### 9.7 Expenses — `/api/expenses`

All create/update requests accept JSON or `multipart/form-data` with optional file field `receipt`.

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | Query: `vehicleId`, `category`, `tripId` | Includes `vehicle`, `trip`; ordered `date DESC` |
| GET | `/:id` | — | Includes vehicle/trip; 404 |
| POST | `/` | Required: `vehicleId`, `category`, `amount`, `date`, `description`; optional `tripId`, `fuelLitres`, `fuelPricePerLitre`, `invoiceNumber`, `vendor`, `receipt` | 400 if required missing; saves `/uploads/<filename>` if file; 201 |
| PUT | `/:id` | Partial fields + optional replacement `receipt` | 404; updates; old receipt file is not deleted |
| DELETE | `/:id` | — | 404; deletes row; receipt file is not deleted |

Expense fields sanitize empty strings to `null` for optional values.

### 9.8 EMI — `/api/emi`

| Method | Path | Request | Behavior |
|---|---|---|---|
| GET | `/` | Query: `vehicleId`, `status` | Includes vehicle; ordered `dueDate ASC` |
| GET | `/vehicle/:vehicleId` | — | All installments for one vehicle ordered `installmentNumber ASC`; includes vehicle |
| GET | `/:id` | — | 404 if missing; includes vehicle |
| POST | `/` | Required: `vehicleId`, `installmentNumber`, `amount`, `dueDate`; optional `paidDate`, `status`, `transactionId` | 400 missing fields; 400 if vehicle missing; status `paid` if `paidDate` present, else provided `status` or `pending`; unique `(vehicleId, installmentNumber)` enforced; 201 |
| PUT | `/:id/pay` | Optional `paidDate`, `transactionId` | 404; sets `paidDate` (default today), `transactionId` (default existing), `status='paid'` |
| PUT | `/:id` | Partial EMI fields | 404; updates allowed fields; empty optional fields become `null`; paidDate forces status `paid` |
| DELETE | `/:id` | — | 404; deletes installment |

> Route order note: `/vehicle/:vehicleId` and `/:id/pay` are declared before `/:id` in their respective methods so they resolve correctly.

### 9.9 Analytics — `/api/analytics`

| Method | Path | Query | Behavior |
|---|---|---|---|
| GET | `/dashboard` | — | One SQL row with: `totalIncome` (completed trips earnings), `totalExpenses` (all expenses), `paidEMI`, `pendingEMI` (status <> paid), `availableVehicles`, `rentedVehicles`, `availableDrivers`, `ongoingTrips`, `activeBookings`; adds `netProfit = income - expenses - paidEMI` and `profitMargin` |
| GET | `/monthly` | `year` (defaults current year) | Three grouped queries: completed trips by month of `startDateTime`, expenses by month of `date`, paid EMI by month of `paidDate`. Returns only months with at least one record: `{ month, income, expenses, driver_cost, emi_paid, trip_count, netProfit }`, sorted by month. `netProfit = income - expenses - emi_paid` |
| GET | `/break-even` | — | CTE aggregates earnings/expenses/paid EMI separately per vehicle to avoid row multiplication; returns `id, model, registrationNumber, purchasePrice, totalEarnings, totalExpenses, emiPaid, breakEvenRemaining`, ordered by smallest remaining amount |
| GET | `/daily-log` | `vehicleId`, `month`, `year` | Trip log rows for a vehicle for the month of `startDateTime`: trip fields, `driverName`, earnings, driverCost, status, ordered by start time. Defaults month/year to current; no frontend page currently calls it |

**Note:** `getDashboardSummary` is all-time across all records. Since seeded EMI "paid" history spans 2022–2024 while seeded trip income is only March 2026, the seeded dashboard shows a large negative net profit by design of the demo data. The monthly report and break-even charts scope by their own criteria.

---

## 10. Frontend architecture and pages

### App shell (`src/App.jsx`, `main.jsx`)

- MUI theme:
  - Primary `#1a3a6b`, secondary `#e63946`
  - Font `"DM Sans", sans-serif`
  - Border radius 8
  - Buttons: no uppercase transform, weight 600
- CSS variables in `src/index.css`:
  - Navy `#0d1b3e`, blue `#1a3a6b`, accent `#e63946`, gold `#f4a261`, teal `#2a9d8f`, green `#2d6a4f`, background `#f0f2f8`, surface `#ffffff`, border `#dde3f0`, text `#1a1a2e`, muted `#6b7280`.
- Providers: `ThemeProvider` → `CssBaseline` → `Toaster` (react-hot-toast mounted but no toast calls found in pages) → `AuthProvider` → `FleetProvider` → `BrowserRouter`.
- `Guard` waits for auth loading; unauthenticated users are redirected to `/login`.
- Unmatched protected paths redirect to `/`.
- `FleetProvider` exists but `useFleet` is not consumed anywhere (legacy/unused).

### Routes

| Path | Page | Purpose |
|---|---|---|
| `/login` | `Login` | Email/password sign-in; demo admin hint shown |
| `/` | `Dashboard` | KPI cards, charts, recent bookings/trips, upcoming EMI, top vehicles, expense breakdown |
| `/analytics` | `Analytics` | Year selector, KPI cards, charts, per-vehicle profitability table |
| `/vehicles` | `Vehicles` | Vehicle list + add/edit/delete |
| `/drivers` | `Drivers` | Driver list + add/edit/delete |
| `/clients` | `Clients` | Client list + add/edit/delete |
| `/bookings` | `Bookings` | Rental contracts + inline status change + add/edit/delete |
| `/trips` | `Trips` | Digital logbook + start/edit/complete/delete |
| `/expenses` | `Expenses` | Monthly/all-time filters + add/edit/delete + receipt links |
| `/emi` | `EMIPayments` | Monthly summary cards + installment table + add/edit/mark-paid/delete |

### Layout

- Fixed top `Navbar`:
  - Sidebar toggle button
  - Brand title "VC2 ⚡ VEHICLE COMMAND CENTER" in Rajdhani
  - Role chip, avatar initial, username, logout button
- Persistent left `Sidebar` (240px) with nav items:
  - Dashboard, Analytics, Vehicles, Drivers, Clients, Bookings, Trips / Logbook, Expenses, EMI Payments
- Content area is shifted by sidebar width with `mt: 64px`; layout is desktop-oriented (persistent drawer, no mobile overlay).

### Contexts

**`AuthContext`**
- State: `user`, `loading`.
- On mount, reads `localStorage.vc2_token`; if present calls `authService.getMe()` and sets user; on failure removes token; always clears loading.
- `login(creds)` calls login API, stores token under `vc2_token`, sets user.
- `logout()` removes token and clears user.
- Exposes `isAuthenticated: !!user`.

**`FleetContext`**
- Stores `vehicles`, `drivers`; exposes `refreshVehicles`, `refreshDrivers`; wrapped around app but unused by pages.

### API layer (`src/services/api.js`)

- Axios instance `baseURL = VITE_API_URL || '/api'`.
- Request interceptor adds `Authorization: Bearer <vc2_token>` when token present.
- Response interceptor:
  - On `401`, ignores login/register attempts so a wrong password does not reload/logout.
  - For other 401s, removes token and hard-redirects to `/login` unless already there.
  - Rejects promise so callers can show errors.

Service wrappers: `authService`, `vehicleService`, `driverService`, `clientService`, `bookingService`, `tripService`, `expenseService`, `emiService`, `analyticsService`.

Notable service detail: `expenseService` checks if any value is a `File`; if so sends `FormData`, converting `null` to empty string and omitting non-File `receipt`; otherwise sends JSON.

### Utilities

- `formatters.js`:
  - `formatCurrency`: `Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits: 0 })` — displays rounded whole rupees even though API values have 2 decimals.
  - `formatDate` → `dd MMM yyyy`
  - `formatDateTime` → `dd MMM yyyy, hh:mm a`
  - `formatTime` → `hh:mm a`
  - `formatKm`, `formatHrs` (`Hh Mm`), `toDateTimeInput`, `assetUrl` (turns `/uploads/...` into API-origin URL).
- `constants.js`: expense categories/labels, booking/driver/EMI status colors, rental type labels.
- `validators.js`: phone (`[6-9]\d{9}`), email, positive amount, future date, GST regex, file size ≤ 5MB, file MIME set, licence min length 6. `required`, `isEmail`, `isPhone`, `isPositive` also exported.
- `helpers.js`: duplicate `formatDate`/`formatCurrency`; not imported anywhere (legacy duplicate).

### Pages in detail

**Login**
- Centered card on navy-blue gradient.
- Email/password required fields, spinner on submit, inline error alert from API.
- On success navigates to `/`.

**Dashboard**
- Fetches in parallel: dashboard summary, monthly report (current year), break-even, bookings, trips, EMIs, expenses.
- 4 KPI cards: Total Revenue, Total Costs (expenses + paid EMI), Net Profit, Fleet Available (+ ongoing trips).
- Charts: Monthly Income vs Expenses (bar), Break-Even per Car (horizontal bar: earnings vs expenses+paid EMI).
- Lists:
  - Recent Bookings: latest 5 by `createdAt`
  - Recent Trips: latest 5 by `startDateTime`
  - Upcoming EMI Payments: non-paid sorted by due date, first 5
  - Top Earning Vehicles: break-even rows sorted by earnings desc, first 5, showing earnings and computed net
  - Expense Breakdown: top 6 categories by total amount
- Footer summary of active bookings/available drivers.

**Analytics**
- Year dropdown: current year and previous 4 years.
- All-time subtitle from dashboard summary.
- KPI cards for selected year: Revenue, Costs (expenses + paid EMI), Net Profit, Profit Margin.
- Charts: Monthly Income vs Expenses for selected year (income vs expenses only) and Break-Even per Car.
- Per-Vehicle Profitability table (all-time, derived from `/analytics/break-even`): vehicle, model, revenue, expenses, EMI paid, net (green/red), margin.

**Vehicles**
- Table columns: Reg. No., Model, Year, Fuel, Seats, Odometer, Status chip, EMI YES/NO, Actions.
- Add/Edit opens `VehicleForm` dialog; Delete uses browser `confirm()` and `alert()` on error.
- Creating/editing with `hasEmi` triggers server schedule generation/rebuild or lock error.

**Drivers**
- Table: Name, Phone, License No., License Expiry (red + warning symbol if past), Std Rate/hr, OT Rate/hr, Status chip, Actions.
- Add/Edit dialog via `DriverForm`; delete via `ConfirmDialog` warning trips are kept but unassigned.
- Errors on save/delete use `alert()`.

**Clients**
- Table: Name, Phone, Email, Vendor Type, GST No., Address, Actions.
- Add/Edit via `ClientForm`; delete via `ConfirmDialog`; backend blocks if bookings exist.
- Errors use `alert()`.

**Bookings**
- Table: Booking number, Client name, Vehicle reg, Type label, Rate, Start, End, Advance, Status chip + inline "Change" dropdown (active/completed/cancelled), Actions.
- Add/Edit via `BookingForm` dialog; delete via `ConfirmDialog` warning trips will also be removed.
- Changing vehicle on a booking with trips is rejected by API.
- Errors use `alert()`.

**Trips / Logbook**
- Table: Trip number, Booking number, Vehicle reg, Driver name, Journey `from → to`, Start, End, Distance, Hours, Earnings, Driver Cost, Status chip, Actions.
- "START TRIP" opens create `TripForm`.
- Ongoing rows show "Complete" button (opens complete mode) and Edit/Delete.
- Delete confirmation warns linked expenses are removed.
- Errors use `alert()`.

**Expenses**
- Header shows total row count and filtered count/total amount.
- Filters:
  - Month picker (`type="month"`) + "All time" switch
  - Vehicle dropdown
  - Category dropdown
- On load, if current month has no expenses and data exists, automatically sets month/year to the latest expense date (so March 2026 seed shows immediately).
- Table: Date, Vehicle, Category label, Description, Vendor, Amount, Trip (number or `#id`), Receipt icon (opens receipt in new tab), Actions.
- `ExpenseForm` dialog handles add/edit, fuel fields and receipt upload.
- Receipt URL resolved via `assetUrl`.

**EMI Payments**
- Summary cards: Due This Month (unpaid due this month), Paid This Month (paid with paidDate this month), Overdue Count (status overdue or unpaid due date in past).
- Table: Vehicle reg, Installment #, Amount, Due Date (red/bold + warning if overdue), Paid Date, Transaction, Status chip, Actions:
  - "Mark Paid" for non-paid rows → confirm dialog → sets paidDate to today
  - Edit / Delete with confirmation
- Add EMI button opens `EMIPaymentForm`.

### Forms

| Form | Fields and behavior |
|---|---|
| `VehicleForm` | Reg no, model, year, color, seating capacity, fuel type select, purchase date, purchase price, current odometer, status select, "Has EMI" checkbox; when checked shows loan amount, interest %, tenure, start date; notes. Client-side validation for required reg/model/year/purchase date/positive price and EMI fields. |
| `DriverForm` | Name, phone, licence number, expiry, address, status select, standard rate, overtime rate, standard hours. Validates name, 10-digit phone, licence ≥ 6 chars, expiry required, standard rate > 0, overtime ≥ standard. |
| `ClientForm` | Name, phone, email, vendor type select (Individual, Corporate, Railway, Hotel, Travel Agency, Other), address, GST. Validates name, phone, optional email/GST format; converts blank optional values to null. |
| `BookingForm` | Loads clients/vehicles on open. Client, vehicle, rental type, dynamic rate label (`per day` / `per month` / `per km`), start date, optional end date, advance payment, status, notes. Validates required client/vehicle/type/rate/start date and end date ≥ start date; sends numeric IDs and values. |
| `TripForm` | Three modes: create, edit, complete. Loads bookings/drivers. Create shows booking select (active bookings only), optional driver select (available drivers or current), start date/time, start odometer, journey from/to, notes; selecting a booking pre-fills start odometer from vehicle odometer if blank. Edit disables booking selector but permits driver reassignment and other fields. Complete shows read-only trip/vehicle/driver/start odometer summary plus end date/time, end odometer, notes; validates end odometer > start. |
| `ExpenseForm` | Loads vehicles and trips. Fields: vehicle, category, amount, date, description, vendor, invoice number, optional trip (filtered to selected vehicle), receipt upload. When category is `fuel`, litres and price/litre fields appear and typing either auto-calculates amount = litres × price. Receipt upload validates ≤ 5MB and MIME types JPG/PNG/WEBP/PDF, shows preview/current receipt link. Sends nulls for non-fuel fields and optional trip; includes `receipt` File when chosen. |
| `EMIPaymentForm` | Loads vehicles. Fields: vehicle, installment number, amount, due date, status, and when status is paid: paid date + transaction ID. Validates vehicle, installment ≥ 1, amount > 0, due date. |

### Shared components

- **`DataTable`**: MUI table with navy header, client-side pagination (default 10 rows; options 5/10/25/50), empty-state message, custom cell renderers, row hover.
- **`MetricCard`**: KPI card with title, big Rajdhani value, optional subtitle/icon/accent navy style.
- **`ConfirmDialog`**: reusable confirm dialog with Cancel and accent Confirm buttons.
- **`LoadingSpinner`**: centered spinner + message.
- **`IncomeExpenseChart`**: Chart.js vertical bar chart of monthly income vs expenses.
- **`BreakEvenChart`**: Chart.js horizontal bar chart of earnings vs (expenses + paid EMI) per car.

---

## 11. Seed data (`server/seeders/runSeed.js`, `seedData.js`)

`npm run seed` runs `sequelize.sync({ force: true })` (drops/recreates all tables), then inserts data and closes the connection. It is destructive.

### 11.1 Users (2)

| Username | Email | Password | Role |
|---|---|---|---|
| `admin` | `admin@vc2fleet.com` | `Admin@123` | `admin` |
| `user` | `user@vc2fleet.com` | `User@123` | `user` |

### 11.2 Vehicles (7)

| Reg No. | Model | Year | Color | Seats | Fuel | Purchase date | Price (₹) | Odometer | Status | EMI terms | Monthly EMI (calculated) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| GJ01AB1234 | Innova Crysta 2.4V MT | 2022 | Pearl White | 7 | diesel | 2022-03-15 | 24,50,000 | 56,970 | available | 18,00,000 @ 8.5%, 48 mo, start 2022-04-01, 24 paid | ₹44,366.95 |
| GJ01CD5678 | HyCross VX 8-Seater | 2023 | Platinum White | 8 | hybrid | 2023-06-10 | 32,00,000 | 38,450 | available | 25,00,000 @ 8%, 60 mo, start 2023-07-01, 9 paid | ₹50,690.99 |
| GJ01EF9012 | Toyota Fortuner 2.8 4x4 | 2022 | Phantom Brown | 7 | diesel | 2022-08-20 | 41,00,000 | 42,300 | rented | 32,00,000 @ 9%, 60 mo, start 2022-09-01, 18 paid | ₹66,426.74 |
| GJ01GH3456 | Rumion V MT 7-Str | 2023 | Silver Metallic | 7 | petrol | 2023-01-05 | 14,50,000 | 29,800 | available | no EMI | — |
| GJ01IJ7890 | Rumion V MT 7-Str (Blue) | 2023 | Blue Metallic | 7 | petrol | 2023-02-18 | 14,80,000 | 18,200 | available | no EMI | — |
| GJ01KL2345 | HyCross Hybrid VX 8S | 2024 | Celestial Black | 8 | hybrid | 2024-01-12 | 33,50,000 | 12,400 | available | 28,00,000 @ 8.25%, 60 mo, start 2024-02-01, 2 paid | ₹57,109.50 |
| GJ01MN6789 | Urban Cruiser Hyryder | 2023 | Enticing Silver | 5 | hybrid | 2023-09-01 | 19,20,000 | 24,500 | maintenance | 15,00,000 @ 8.75%, 36 mo, start 2023-10-01, 6 paid | ₹47,525.26 |

Seed notes: Innova is described as primary airport transfer; HyCross VX corporate 8-pax; Fortuner premium; Rumions budget; HyCross Hybrid newest premium; Hyryder compact city.

### 11.3 Drivers (6)

| Name | Phone | Licence No. | Expiry | Address | Std rate | OT rate | Std hrs | Status |
|---|---|---|---|---|---|---|---|---|
| Ramesh Patel | 9876543210 | GJ0120200012345 | 2027-06-30 | Ahmedabad | ₹200 | ₹300 | 12 | available |
| Suresh Sharma | 9765432109 | GJ0119990023456 | 2026-12-31 | Gandhinagar | ₹200 | ₹300 | 12 | available |
| Vikram Singh | 9654321098 | GJ0120180034567 | 2025-09-15 | Surat | ₹220 | ₹330 | 12 | on-trip |
| Mukesh Joshi | 9543210987 | GJ0120210045678 | 2028-03-20 | Ahmedabad | ₹200 | ₹300 | 12 | available |
| Dinesh Kumar | 9432109876 | GJ0120160056789 | 2026-07-10 | Vadodara | ₹180 | ₹270 | 12 | available |
| Harish Verma | 9321098765 | GJ0120220067890 | 2029-01-25 | Ahmedabad | ₹220 | ₹330 | 12 | available |

Statuses in seed are not reconciled with trip history (all 19 trips are completed, yet one driver remains `on-trip` and one vehicle remains `rented` to preserve demo variety).

### 11.4 Clients (6)

| Name | Phone | Email | Vendor type | GST | Address |
|---|---|---|---|---|---|
| Indian Railways | 7900000001 | booking@indianrailways.gov.in | Railway | 24AAACI0000A1Z5 | Railway Station, Ahmedabad |
| Gujral Enterprises | 9800000002 | gujral@gujralent.com | Corporate | — | SG Highway, Ahmedabad |
| Adani Group Travel | 9700000003 | travel@adanigroup.com | Corporate | 24AABCA0472L1ZP | Shantigram, Ahmedabad |
| Hotel Grand Hyatt | 7900000004 | concierge@grandhyatt.com | Hotel | — | Judges Bungalow Rd, Ahmedabad |
| Torrent Pharmaceuticals | 9600000005 | fleet@torrentpharma.com | Corporate | 24AABCT1234M1ZE | Torrent House, Ahmedabad |
| Walk-in Customer | 9000000006 | — | Individual | — | Ahmedabad, Gujarat |

### 11.5 Bookings (7, one per vehicle)

All start `2026-03-01`, status `active`, no end date, advance 0.

| # | Vehicle | Client | Type | Rate (₹) | Notes |
|---|---|---|---|---|---|
| 0 | Innova Crysta | Indian Railways | daily | 3,500/day | Innova for Railway staff transfers |
| 1 | HyCross VX | Adani Group Travel | monthly | 90,000/month | HyCross monthly corporate contract |
| 2 | Fortuner | Hotel Grand Hyatt | daily | 5,500/day | Fortuner hotel guest transfers |
| 3 | Rumion White | Gujral Enterprises | daily | 2,500/day | Rumion White daily contract |
| 4 | Rumion Blue | Gujral Enterprises | daily | 2,500/day | Rumion Blue daily contract |
| 5 | HyCross Hybrid | Torrent Pharmaceuticals | monthly | 95,000/month | HyCross Hybrid premium monthly |
| 6 | Hyryder | Walk-in Customer | per-km | 18/km | Hyryder per-km walk-in |

### 11.6 Trips (19 completed seed trips)

Each trip is created with computed distance, duration, earnings, driver cost/overtime, and an auto-created `driver-payment` expense. Vehicle odometer is updated to the trip's end odometer.

| Booking / Vehicle | Driver | Date (seed local time) | Route | Km | Hrs | Earnings (₹) | Driver cost (₹) |
|---|---|---|---|---|---:|---:|---:|
| Innova (daily) | Ramesh Patel | Mar 1, 10:00–22:00 | Ahmedabad Rly Station → Gandhinagar Secretariat | 206 | 12.00 | 3,500.00 | 2,500.00 |
| Innova | Ramesh Patel | Mar 2, 11:00–23:00 | Ahmedabad Rly Station → Sabarmati Ashram | 210 | 12.00 | 3,500.00 | 2,500.00 |
| Innova | Ramesh Patel | Mar 7, 09:00–21:30 | Kalupur Station → Kevadia Colony | 240 | 12.50 | 3,500.00 | 2,550.00 |
| Innova | Ramesh Patel | Mar 14, 09:30–21:00 | Ahmedabad Rly Station → Anand | 180 | 11.50 | 3,500.00 | 2,300.00 |
| HyCross VX (monthly) | Suresh Sharma | Mar 3, 08:00–20:00 | Shantigram → Mundra Port | 170 | 12.00 | 3,000.00 | 2,400.00 |
| HyCross VX | Suresh Sharma | Mar 10, 07:30–22:00 | Adani HQ → Hazira Port Surat | 280 | 14.50 | 3,000.00 | 3,150.00 |
| HyCross VX | Suresh Sharma | Mar 18, 09:00–19:30 | Adani HQ → Gandhinagar GIFT City | 150 | 10.50 | 3,000.00 | 2,100.00 |
| Fortuner (daily) | Vikram Singh | Mar 5, 14:00–22:30 | Hotel Grand Hyatt → Ahmedabad Airport | 180 | 8.50 | 5,500.00 | 1,980.00 |
| Fortuner | Vikram Singh | Mar 12, 06:00–20:00 | Ahmedabad Airport → Udaipur City Palace | 270 | 14.00 | 5,500.00 | 3,300.00 |
| Fortuner | Vikram Singh | Mar 20, 10:00–23:45 | Hotel Grand Hyatt → Dwarka Temple | 240 | 13.75 | 5,500.00 | 3,217.50 |
| Rumion White (daily) | Mukesh Joshi | Mar 7, 13:00–Mar 8 00:15 | Gujral Office SG Hwy → Unjha | 56 | 11.25 | 2,500.00 | 2,250.00 |
| Rumion White | Mukesh Joshi | Mar 15, 10:00–22:00 | Gujral Office → Mehsana | 104 | 12.00 | 2,500.00 | 2,500.00 |
| Rumion Blue (daily) | Dinesh Kumar | Mar 8, 09:00–21:30 | Gujral Office → Himmatnagar | 180 | 12.50 | 2,500.00 | 2,295.00 |
| Rumion Blue | Dinesh Kumar | Mar 16, 08:30–20:00 | Gujral Office → Palanpur | 160 | 11.50 | 2,500.00 | 2,070.00 |
| HyCross Hybrid (monthly) | Harish Verma | Mar 4, 08:00–19:00 | Torrent Pharma → Vadodara Plant | 150 | 11.00 | 3,166.67 | 2,420.00 |
| HyCross Hybrid | Harish Verma | Mar 11, 07:00–21:00 | Torrent Pharma → Bharuch | 230 | 14.00 | 3,166.67 | 3,300.00 |
| HyCross Hybrid | Harish Verma | Mar 19, 09:00–20:30 | Torrent Pharma HQ → Ankleshwar | 140 | 11.50 | 3,166.67 | 2,530.00 |
| Hyryder (per-km) | Ramesh Patel | Mar 6, 10:00–17:00 | Ahmedabad City → Akshardham Gandhinagar | 140 | 7.00 | 2,520.00 | 1,400.00 |
| Hyryder | Ramesh Patel | Mar 13, 09:00–19:00 | Ahmedabad City → Nal Sarovar | 160 | 10.00 | 2,880.00 | 2,000.00 |

Total trip earnings = **₹64,400.01** (rounding produces the `.01` for monthly trips).

### 11.7 Expenses

- **19** auto-created `driver-payment` expenses from trips = **₹46,762.50**
- **13** manual templates in `seedData.js`:
  - 9 fuel expenses = **₹25,300** (total 270 litres across vehicles)
  - 2 servicing = **₹10,300**
  - 1 repair = **₹3,200**
  - 1 insurance = **₹12,000**
- Total expenses after seed: **32 rows, ₹97,562.50**

### 11.8 EMI schedules

Generated for the 5 EMI vehicles:

| Vehicle | Total installments | Paid | Overdue | Pending | Monthly (₹) |
|---|---:|---:|---:|---:|---:|
| GJ01AB1234 | 48 | 24 | 24 | 0 | 44,366.95 |
| GJ01EF9012 | 60 | 18 | 34 | 8 | 66,426.74 |
| GJ01CD5678 | 60 | 9 | 33 | 18 | 50,690.99 |
| GJ01MN6789 | 36 | 6 | 30 | 0 | 47,525.26 |
| GJ01KL2345 | 60 | 2 | 33 | 25 | 57,109.50 |
| **Total** | **264** | **59** | **154** | **51** | |

- First `emiPaidInstallments` rows are marked `paid` with `paidDate = dueDate`.
- Remaining rows are `overdue` if due date < seed run time, else `pending`.
- Overdue counts grow as time passes (as of December 2026).

### 11.9 Current seeded dashboard totals (verified live)

| Metric | Value |
|---|---:|
| Total Income | ₹64,400.01 |
| Total Expenses | ₹97,562.50 |
| Paid EMI | ₹31,16,077.59 |
| Pending EMI (non-paid, includes overdue + pending) | ₹1,11,78,079.17 |
| Dashboard Net Profit (all-time formula) | -₹31,49,240.08 |
| Profit Margin | -4,890.12% |
| Available Vehicles / Rented / Maintenance | 5 / 1 / 1 |
| Available Drivers / On-trip | 5 / 1 |
| Active Bookings | 7 |
| Ongoing Trips | 0 |

---

## 12. Verification and QA performed

Verification was done at commit `268faca` against a temporary portable PostgreSQL 16.2 on port 55432; test harness scripts live outside the repo in `C:\Users\satya\AppData\Local\Temp\opencode\pg-portable\` and are not committed.

### Real database + seed
- Fresh seed completed successfully.
- Counts after clean seed: 7 vehicles, 6 drivers, 6 clients, 7 bookings, 19 trips, 32 expenses, 264 EMI rows.
- Total income computed as ₹64,400.01.

### API smoke tests
- **49/49 PASS** in first suite (auth, CRUD, guards, analytics, relationships, delete policies).
- **17/17 PASS** in second suite (additional guards/edge cases after fixes).
- **Total: 66 API checks passed.**

### Headless-Chrome UI tests
- **24/24 PASS** — login + render all 8 main pages with zero console errors, zero failed network requests, no `NaN` in rendered output.
- **12/12 PASS** — Bookings create/edit/delete through the UI.
- **11/11 PASS** — Trip start/complete (120 km, ₹3,500 earnings) /delete through UI.
- **Total: 47 UI checks passed.**

### Static checks
- `npm run lint` → clean.
- `npm run build` → succeeds (only the pre-existing Vite chunk-size warning around ~859 kB).
- All server JS files pass `node --check`.
- Uploaded test receipt was removed; `server/uploads/` contains only `.gitkeep`.
- Temp database was re-seeded clean after tests.

---

## 13. Git and remote state

- Repository root: `C:\Users\satya\Downloads\webDev Project\VC2(VehicleCommandCenter)`
- Current branch: `raja`
- Remote `origin`: `https://github.com/SatyanshuSatyam/VC2-VehicleCommandCenter-.git`
- Local `raja` tracks `origin/raja`; working tree is kept in sync.
- GitHub branch view: `https://github.com/SatyanshuSatyam/VC2-VehicleCommandCenter-/tree/raja`

### Commit history

| Commit | Date | Message | Notes |
|---|---|---|---|
| `264b389` | 2026-05-28 | Initial core services for Fleet Management System | Also `origin/Services-left-Out` |
| `c63c66f` | 2026-05-28 | changes breaks | |
| `268faca` | 2026-12-16 | Align API and frontend, complete CRUD lifecycles, fix runtime bugs | Feature commit; 63 files changed, 2290 insertions, 4023 deletions |

Branches: local `main`, `raja`; remote `origin/main`, `origin/raja`, `origin/Services-left-Out` (and `origin/HEAD -> origin/main`).

---

## 14. What was changed/fixed in the final commit (`268faca`)

Highlights from the commit and verified behavior:

- Replaced committed env files with `.env.example` templates; ignored real `.env`/`server/.env`; ignored uploaded receipts.
- Aligned frontend and backend around the rental-contract booking model (`rentalType`, `rate`, `startDate`, `endDate`, `advancePayment`, statuses active/completed/cancelled); removed old driver/fare/pickup/drop fields from booking UI.
- Completed CRUD lifecycles for vehicles, drivers, clients, bookings, trips, expenses, EMI.
- Added vehicle EMI schedule generation/rebuild with paid-installment lock.
- Added booking vehicle-change guard after trips exist; booking delete cascade with ongoing-trip guard; driver delete unassigns trips; trip delete releases vehicle/driver and removes linked expenses.
- Trip completion calculates distance, duration, earnings, driver cost/overtime, updates odometer, frees vehicle/driver, creates driver-payment expense.
- Wired dashboard/analytics to real PostgreSQL queries instead of placeholders.
- Fixed booking/trip number generation to `beforeValidate` with random suffix; hook errors carry `statusCode = 400`; multer filter errors carry `statusCode = 400`.
- Fixed frontend dev console errors by migrating MUI v9 props: `InputLabelProps` → `slotProps.inputLabel`, `primaryTypographyProps` → `slotProps.primary` across affected files.
- Fixed Axios 401 interceptor so failed login attempts don't clear token/reload the page.
- Scoped ESLint React rules to `src`, Node CommonJS globals to `server`, disabled `react-hooks/set-state-in-effect` for data-fetch effects, and allowed provider+hook files for react-refresh.
- Updated README to current setup, domain rules, API overview, and limitations.

---

## 15. Known limitations, risks and notes

1. **Password hash leak in auth API (fixed):** login/register/me responses strip `password` via `publicUser()`.
2. **Authorization:** `adminOnly` protects the all-tickets list and ticket update endpoints; normal `user` accounts receive 403 there. `POST /api/auth/register` is public and creates normal `user` accounts (never `admin`).
3. **No automated test suite in repo:** verification scripts are temp-only; `docs/QA_TEST_CHECKLIST.md` is a manual checklist.
4. **Outdated QA checklist:** still references old concepts such as booking `pending`/`confirmed` statuses, driver/fare fields on bookings, a vehicle status donut chart, and monthly filters that don't match the current app.
5. **No migrations:** `server/migrations/` is empty. Dev uses `sequelize.sync()` (creates missing tables, does not alter existing columns); `npm run seed` force-drops/recreates all tables. Production should use migrations and `NODE_ENV=production`.
6. **Seed is destructive and its data is dated March 2026:** running `npm run seed` wipes all tables. The header comment says "18 completed trips" but there are actually **19** trip templates.
7. **Seed accounting is intentionally unbalanced all-time:** paid EMI history spans 2022–2024 while trip income is only March 2026, producing a large negative all-time dashboard net profit; monthly report is scoped by year/month.
8. **Trip edit vs driver-payment expense:** editing a completed trip or reassigning its driver recalculates trip driverCost but does not create/update/remove the linked driver-payment expense row.
9. **Expense receipts orphan files:** replacing or deleting an expense does not delete the old file from `server/uploads`; backend validates upload by file extension, not MIME content.
10. **Validation is uneven:** several checks exist only in the frontend (e.g., booking endDate ≥ startDate, positive rate); backend enforces key required fields and model constraints but accepts some values the UI blocks. API auth token has no revocation/logout blacklist; logout only removes local token.
11. **Rounding/display:** DB stores 2-decimal values; `formatCurrency` displays rounded whole rupees (`maximumFractionDigits: 0`), so paise values like ₹64,400.01 display as ₹64,400 in tables/cards.
12. **Driver-cost edge cases:** post-22:00 overtime rule only checks `getHours() >= 22`, so trips ending after midnight (hour 0) don't trigger it; very short trips ending after 22:00 could produce negative standard hours.
13. **Unused/legacy code:** `src/utils/helpers.js` (duplicate formatters), `FleetContext`/`useFleet`, `react-hot-toast` Toaster, `GET /api/analytics/daily-log`, `GET /api/vehicles/profitability`, and `vehicleService.getProfitability`/`analyticsService.getDailyLog` are not consumed by any page; Tailwind packages are installed but not configured.
14. **In-memory/client-side pagination:** list APIs return all rows and `DataTable` paginates client-side (10 rows default). Fine for small fleets, not large datasets.
15. **Root reference files:** `Fleet_Management_Complete_Guide_POSTGRESQL.md` and `DRIVER LOGBOOK UPDATED.xlsx` are tracked in the repository as reference material.
16. **Build warning:** Vite reports a large-chunk warning (~859 kB) on production build; build still succeeds.
