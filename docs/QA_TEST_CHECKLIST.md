# VC2 — QA Test Checklist

Follow this checklist to manually test the VC2 application.

## AUTH TESTS
- [ ] Login with valid credentials → redirects to dashboard
- [ ] Login with wrong password → shows error message (not a crash)
- [ ] Login with empty fields → shows validation error
- [ ] Access `/dashboard` without login → redirects to `/login`
- [ ] Access protected route without token → redirects to `/login`
- [ ] Token expiry → auto-logout and redirect to `/login`
- [ ] Refresh page while logged in → stays logged in (token persists)
- [ ] Logout → clears token, redirects to `/login`, back button does not return

## VEHICLES TESTS
- [ ] Load vehicles page → table shows all vehicles
- [ ] Add vehicle with all required fields → appears in table
- [ ] Add vehicle with missing required field → shows validation error
- [ ] Add duplicate registration number → shows error from backend
- [ ] Edit vehicle → modal pre-fills with existing data
- [ ] Edit vehicle → save → table updates without page reload
- [ ] Delete vehicle → confirmation prompt shown
- [ ] Delete vehicle → confirmed → removed from table
- [ ] Delete vehicle that has linked bookings/trips → check if backend prevents or cascades

## DRIVERS TESTS
- [ ] Add driver with valid data → appears in table
- [ ] Add driver with invalid phone (< 10 digits) → validation error
- [ ] Add driver with past license expiry → system flags or warns
- [ ] Add driver with duplicate license number → backend error shown
- [ ] Edit driver status available ↔ off-duty → badge updates in table
- [ ] Delete driver → confirmation + removed from table

## CLIENTS TESTS
- [ ] Add client (minimal: name + phone only) → works
- [ ] Add client with invalid email → validation error
- [ ] Add client with invalid GST format → validation error
- [ ] Edit client → data pre-fills correctly
- [ ] Delete client → works

## BOOKINGS TESTS
- [ ] Add booking → client/vehicle/driver dropdowns load correctly
- [ ] Add booking with past startDate → validation warning
- [ ] Add booking with endDate before startDate → validation error
- [ ] Save booking → appears in table with status 'pending'
- [ ] Change status via inline badge → updates in table
- [ ] Status flow: pending → confirmed → ongoing → completed (test each step)
- [ ] Cancel a booking in 'confirmed' state → status changes to cancelled
- [ ] Edit booking → modal pre-fills, save updates table
- [ ] Delete booking → confirmation + removed

## TRIPS TESTS
- [ ] Start trip (add) → only shows confirmed bookings in dropdown
- [ ] Start trip → appears in table with status 'ongoing'
- [ ] Complete trip → form shows only odometer + notes fields
- [ ] Complete trip with end odometer < start odometer → validation error
- [ ] Complete trip → status changes to 'completed', totalKm calculated correctly
- [ ] Edit trip → data pre-fills
- [ ] Delete trip → works

## EXPENSES TESTS
- [ ] Add expense without file → saves successfully
- [ ] Add expense with valid image (JPG < 5MB) → saves with receipt link
- [ ] Add expense with PDF receipt → saves with receipt link
- [ ] Add expense with file > 5MB → validation error before upload
- [ ] Add expense with invalid file type (.exe) → validation error
- [ ] Receipt link in table → opens file in new tab
- [ ] Monthly filter → shows only expenses for selected month
- [ ] Vehicle filter → shows only expenses for that vehicle
- [ ] Category filter → shows only expenses of that category
- [ ] All-time toggle → shows all expenses regardless of date
- [ ] Edit expense → pre-fills, existing receipt file name shown
- [ ] Delete expense → works

## EMI PAYMENTS TESTS
- [ ] Add EMI payment with all fields → appears in table
- [ ] Overdue EMI (dueDate in past, status=pending) → auto-highlights row in red
- [ ] "Mark as Paid" button → sets status=paid, paidDate=today, refreshes table
- [ ] Summary cards at top update after marking as paid
- [ ] Edit EMI → pre-fills correctly
- [ ] Delete EMI → works

## ANALYTICS / PROFIT TESTS
- [ ] Overall profit KPIs match sum of completed booking fares minus all expenses
- [ ] Monthly filter: select a month with no data → shows ₹0, no crash
- [ ] Monthly filter: previous month → shows different values than current month
- [ ] Per-vehicle table: vehicle with no bookings shows ₹0 revenue
- [ ] Per-vehicle table: vehicle with expenses > revenue shows negative net (red)
- [ ] Filter "This Year" → recalculates all vehicle earnings correctly
- [ ] Charts render without errors when data arrays are empty
- [ ] Month-over-month % change: positive month shows ▲ in green, negative shows ▼ in red

## DASHBOARD TESTS
- [ ] All 4 KPI cards show correct totals (verify against known seed data)
- [ ] Revenue vs expenses chart renders correctly
- [ ] Vehicle status donut chart reflects correct counts
- [ ] Recent bookings table shows last 5 by date
- [ ] Recent trips table shows last 5 by date
- [ ] Upcoming EMI shows only pending/overdue items
- [ ] Dashboard loads in < 3 seconds on localhost
- [ ] Dashboard layout on 1920×1080 → fills full width
- [ ] Dashboard layout on 1366×768 → no horizontal scroll
- [ ] Dashboard layout on 768px (tablet) → 2-column or 1-column graceful

## EDGE CASE / REGRESSION TESTS
- [ ] All pages load with empty database (no seed data) → no crashes, shows empty state
- [ ] Very long names (50+ chars) in table → truncated with ellipsis, not breaking layout
- [ ] ₹0 fare booking → allowed, shows ₹0 in table
- [ ] Concurrent browser tab: add in tab 1, refresh tab 2 → shows new record
- [ ] Network offline: form submit → shows error message, not blank screen
- [ ] Fast double-click on submit button → does NOT create duplicate records
- [ ] SQL/NoSQL injection in text fields → backend sanitizes, no crash
- [ ] XSS: enter <script>alert('x')</script> in a name field → displayed as text, not executed
- [ ] Session token manually deleted from localStorage → auto-logout on next API call
