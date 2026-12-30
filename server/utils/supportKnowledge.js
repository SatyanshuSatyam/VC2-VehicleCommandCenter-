/**
 * Curated VC2 support knowledge base.
 *
 * This file is intentionally self-contained and safe to use as context for an
 * optional LLM: it contains no credentials, environment values, database rows,
 * personal data or internal implementation secrets. Keep it that way.
 */

const PAGE_LABELS = {
  '/': 'Dashboard',
  '/analytics': 'Analytics',
  '/vehicles': 'Vehicles',
  '/drivers': 'Drivers',
  '/clients': 'Clients',
  '/bookings': 'Bookings',
  '/trips': 'Trips / Logbook',
  '/expenses': 'Expenses',
  '/emi': 'EMI Payments',
  '/payments': 'Payments',
  '/reminders': 'Service Reminders',
  '/driver': 'Driver Screen',
  '/support': 'Support',
  '/login': 'Login',
};

const PAGE_SUPPORT_CATEGORY = {
  '/': 'navigation',
  '/analytics': 'analytics',
  '/vehicles': 'vehicles',
  '/drivers': 'drivers',
  '/clients': 'clients',
  '/bookings': 'bookings',
  '/trips': 'trips',
  '/expenses': 'expenses',
  '/emi': 'emi',
  '/payments': 'clients',
  '/reminders': 'vehicles',
  '/driver': 'trips',
  '/support': 'other',
  '/login': 'login',
};

const KNOWLEDGE_BASE = [
  {
    id: 'getting-started',
    title: 'Getting started and navigation',
    category: 'navigation',
    pages: ['/', '/support'],
    keywords: [
      'vc2', 'vehicle command center', 'navigate', 'navigation', 'sidebar', 'menu',
      'pages', 'where is', 'where can i find', 'where do i find', 'what can you do',
      'help me', 'how to use', 'overview', 'what is this app', 'what does vc2 do',
      'modules', 'sections', 'screen',
    ],
    answer:
      'VC2 (Vehicle Command Center) is a fleet operations and vehicle-rental management app. Use the left sidebar to open each module:\n' +
      '• Dashboard — KPIs, monthly income vs expenses chart, break-even chart, recent bookings/trips, upcoming EMI and expense breakdown.\n' +
      '• Analytics — year filter, monthly performance, break-even and per-vehicle profitability.\n' +
      '• Vehicles — add/edit/delete cars, set insurance/PUC/fitness/permit expiry dates and set up loan EMI schedules; document expiry alerts appear for documents expiring within 30 days or already expired.\n' +
      '• Drivers — driver profiles, licence expiry, standard/overtime pay rates and status.\n' +
      '• Clients — customers/vendors with contact, GST and vendor type.\n' +
      '• Bookings — rental contracts (daily, monthly, per-km) linking a vehicle and a client.\n' +
      '• Trips / Logbook — start, complete, edit and delete trips; earnings and driver cost are calculated automatically. Each trip has a Damage Log (before/after photos), a WhatsApp share button and Excel export.\n' +
      '• Expenses — fuel, servicing, repair, insurance, tyre, driver payment, EMI and other costs with optional receipts and Excel export.\n' +
      '• EMI Payments — loan installment schedule, overdue tracking and mark-as-paid.\n' +
      '• Payments — client payment tracker: billed, received and pending amounts per client, with WhatsApp payment reminders.\n' +
      '• Service Reminders — reminders per vehicle by due date and/or odometer reading, with overdue and due-soon alerts.\n' +
      '• Driver Screen — a simple English/Hindi/Gujarati screen with large buttons for Start Trip, End Trip and Upload Bill.\n' +
      '• Support — your support tickets and, for admins, all tickets raised by users.\n' +
      'The floating Support Assistant button (bottom-right) is available on every page. Tell me which page you are on and what you want to do, and I will guide you step by step.',
  },
  {
    id: 'login-session',
    title: 'Login, logout and session problems',
    category: 'login',
    pages: ['/login'],
    keywords: [
      'login', 'log in', 'sign in', 'signin', 'logout', 'log out', 'sign out',
      'password', 'email', 'credentials', 'invalid credentials', 'session',
      'session expired', 'token', 'expired', 'not authorised', 'not authorized',
      'unauthorized', '401', 'cannot login', "can't login", 'unable to login',
      'access denied', 'register', 'create account', 'signup', 'sign up',
    ],
    errorPatterns: [
      'invalid credentials', 'not authorised', 'not authorized', 'no token',
      'invalid or expired token', 'invalid token', 'session expired',
      'please sign in again', 'too many login',
    ],
    answer:
      'Login and session help:\n' +
      '1. Open the login page and enter the email and password given to you by your administrator (emails are not case-sensitive, passwords are).\n' +
      '2. "Invalid credentials" means the email or password is wrong. Re-type both carefully, check Caps Lock, and ask your administrator to confirm your account or reset your password if needed. VC2 does not have a self-service password reset.\n' +
      '3. "Not authorised — no token", "Invalid or expired token", "Session expired – please sign in again" or an unexpected redirect to /login means your session ended or the stored login token is no longer valid. Sign in again to get a fresh session.\n' +
      '4. Use the logout icon in the top-right navbar to sign out. Logging out removes the session token from this browser.\n' +
      '5. If the login page will not load or the API server is unreachable, see the connection troubleshooting steps in the technical errors topic.\n' +
      'Never share your password, token or full browser storage with the assistant or in a support ticket. If you are locked out after these steps, raise a support ticket with your username/email and the exact message you see (never the password).',
  },
  {
    id: 'dashboard',
    title: 'Dashboard metrics and charts',
    category: 'analytics',
    pages: ['/'],
    keywords: [
      'dashboard', 'kpi', 'total revenue', 'total income', 'total cost', 'total costs',
      'net profit', 'net loss', 'negative net profit', 'profit margin', 'fleet available',
      'available vehicles', 'ongoing trips', 'recent bookings', 'recent trips',
      'upcoming emi', 'top earning vehicles', 'expense breakdown', 'why is net profit negative',
      'dashboard numbers', 'cards', 'summary',
    ],
    errorPatterns: ['could not load dashboard', 'failed to load dashboard', 'dashboard not loading'],
    answer:
      'The Dashboard shows an all-time summary of the fleet:\n' +
      '• Total Revenue = sum of earnings from completed trips only.\n' +
      '• Total Costs = all recorded expenses + EMI installments marked paid.\n' +
      '• Net Profit = Total Revenue − Total Expenses − Paid EMI.\n' +
      '• Fleet Available = vehicles with status "available" (with ongoing trips shown as a subtitle).\n' +
      'Lower sections show the monthly Income vs Expenses chart, Break-Even per Car chart, latest bookings and trips, upcoming (non-paid) EMI rows, top earning vehicles and the largest expense categories.\n' +
      'If Net Profit looks negative: that is expected with demo/seed data because paid EMI history covers earlier years while trip income is only from the recorded trip period. The formula is all-time and counts only completed trips as revenue — ongoing trips do not add revenue until completed. Also check that expenses are not duplicated and that EMI rows marked paid are correct.\n' +
      'If the dashboard is blank or shows a load error, check the technical/connection topic or raise a support ticket with the exact error shown.',
  },
  {
    id: 'analytics',
    title: 'Analytics, monthly report and break-even',
    category: 'analytics',
    pages: ['/analytics'],
    keywords: [
      'analytics', 'monthly report', 'monthly chart', 'year filter', 'select year',
      'break even', 'break-even', 'break even per car', 'profitability', 'per vehicle profit',
      'profit margin', 'revenue', 'income vs expenses', 'top earners', 'net', 'margin',
      'why is margin negative', 'monthly income',
    ],
    errorPatterns: ['could not load analytics', 'failed to load analytics', 'analytics not loading'],
    answer:
      'The Analytics page helps you review performance:\n' +
      '1. Use the Year dropdown at the top to switch the monthly Income vs Expenses chart. Months with no records are simply not drawn, so an empty chart means no completed trips, expenses or paid EMI exist in that year.\n' +
      '2. KPI cards for the selected year show Revenue, Costs (expenses + paid EMI), Net Profit and Profit Margin.\n' +
      '3. Break-Even per Car compares each vehicle\'s total earnings against its expenses + paid EMI. The remaining amount is purchase price minus net profit; a lower or negative remaining amount means the vehicle has reached or passed break-even.\n' +
      '4. Per-Vehicle Profitability table (all-time) shows revenue, expenses, EMI paid, net and margin per vehicle, calculated from completed trips, all expenses for that vehicle and paid EMI rows.\n' +
      'Formula reminders: revenue only includes completed trips; pending/overdue EMI is not counted as paid cost; the monthly report files EMI by paid date and expenses by expense date. If numbers look unexpected, check the relevant trip dates, expense dates and paid dates. If the page fails to load, use the technical/connection topic or raise a support ticket.',
  },
  {
    id: 'vehicles-crud',
    title: 'Vehicles: add, edit, status, delete and duplicate errors',
    category: 'vehicles',
    pages: ['/vehicles'],
    keywords: [
      'vehicle', 'vehicles', 'car', 'add vehicle', 'new vehicle', 'edit vehicle',
      'update vehicle', 'delete vehicle', 'remove vehicle', 'registration number',
      'registration', 'model', 'seating capacity', 'fuel type', 'purchase date',
      'purchase price', 'odometer', 'vehicle status', 'available', 'rented', 'maintenance',
      'duplicate registration', 'registrationnumber', 'cannot delete vehicle', 'vehicle form',
      'fleet',
    ],
    errorPatterns: [
      'reference this vehicle', 'duplicate: registrationnumber', 'registrationnumber already exists',
      'vehicle not found', 'seating capacity', 'fueltype', 'vehicle validation',
    ],
    answer:
      'Managing vehicles (Vehicles page):\n' +
      '1. Click ADD VEHICLE to create a vehicle. Required fields: registration number, model, year, purchase date and purchase price; seating capacity, color, fuel type, current odometer, status and notes are optional.\n' +
      '2. Edit opens the same form with the row values. Registration numbers are stored in uppercase; duplicate values are rejected with "Duplicate: registrationNumber already exists" — search the list and use the existing vehicle instead.\n' +
      '3. Status can be available, rented or maintenance. Starting a trip on an active booking automatically marks the vehicle rented; completing or deleting that trip marks it available. You can also change status manually in Edit when needed (for example, maintenance).\n' +
      '4. EMI setup is done in the same form by ticking "Has EMI" (see the EMI setup topic).\n' +
      '5. Delete is blocked if any booking references the vehicle: "Cannot delete — N booking(s) reference this vehicle. Delete the bookings first." Delete those bookings first (this also removes their trips and trip-linked expenses). Deleting a vehicle that has no bookings also removes its expenses and EMI schedule rows.\n' +
      'If a form will not save, fix all highlighted fields (red helper text) and try again. If the error persists, raise a support ticket with the registration number and exact message.',
  },
  {
    id: 'vehicle-emi-setup',
    title: 'Vehicle EMI setup, schedule generation and paid-installment lock',
    category: 'emi',
    pages: ['/vehicles', '/emi'],
    keywords: [
      'has emi', 'emi setup', 'vehicle emi', 'loan amount', 'interest rate', 'interest',
      'tenure', 'tenure months', 'emi start date', 'emi schedule', 'generate schedule',
      'emi terms', 'emi monthly installment', 'calculate emi', 'emi formula',
      'emi terms cannot be changed', 'change emi', 'disable emi', 'rebuild schedule',
      'edit emi', 'loan', 'installment amount',
    ],
    errorPatterns: [
      'emi terms cannot be changed', 'cannot be changed after installments have been paid',
      'loan amount, interest rate, tenure and start date are required',
      'emi terms', 'installments have been paid',
    ],
    answer:
      'EMI setup on a vehicle:\n' +
      '1. Open Vehicles → Add Vehicle (or Edit on a vehicle) and tick "Has EMI". Enter EMI loan amount, annual interest rate (%), tenure in months and EMI start date. All four are required when Has EMI is on.\n' +
      '2. On save, VC2 calculates the monthly installment using the reducing-balance formula and automatically creates one EMI installment row per month of the tenure, starting from the EMI start date.\n' +
      '3. If the vehicle has no paid installments yet, saving changed loan terms rebuilds the whole schedule from the new terms. Turning Has EMI off also removes the schedule when nothing has been paid.\n' +
      '4. Once any installment is marked paid, the loan terms are locked. Changing loan amount, interest rate, tenure, start date, or disabling EMI returns "EMI terms cannot be changed after installments have been paid." Other vehicle fields can still be edited. If the original terms were entered incorrectly, raise a support ticket with the vehicle registration and the corrected terms — do not mark or delete installments just to bypass the lock.\n' +
      '5. After setup, review and manage individual installments on the EMI Payments page. If EMI rows are missing, check that Has EMI is enabled and the terms were saved correctly.',
  },
  {
    id: 'drivers',
    title: 'Drivers: add, edit, rates, licence expiry and delete rules',
    category: 'drivers',
    pages: ['/drivers'],
    keywords: [
      'driver', 'drivers', 'add driver', 'new driver', 'edit driver', 'delete driver',
      'remove driver', 'licence', 'license', 'license number', 'licence expiry',
      'license expiry', 'expiry', 'standard rate', 'overtime rate', 'standard hours',
      'overtime', 'on-trip', 'off-duty', 'driver unavailable', 'driver not available',
      'duplicate license', 'licensenumber', 'phone', 'driver pay',
    ],
    errorPatterns: [
      'duplicate: licensenumber', 'licensenumber already exists', 'overtime rate',
      'overtime rate must be greater', 'driver is not available', 'driver not found',
      'driver is on a trip', 'cannot delete a driver who is on a trip',
    ],
    answer:
      'Managing drivers (Drivers page):\n' +
      '1. Add Driver requires name, 10-digit phone, licence number, licence expiry, standard rate per hour and overtime rate per hour. Standard hours defaults to 12.\n' +
      '2. Overtime rate must be greater than or equal to the standard rate, otherwise the form/API rejects it. Licence numbers are uppercase and must be unique ("Duplicate: licenseNumber already exists" means another driver already uses it).\n' +
      '3. Licence expiry is highlighted in red with a warning when it is in the past — update the expiry after renewal so the record stays accurate.\n' +
      '4. A driver with status "on-trip" cannot be deleted: "Cannot delete a driver who is on a trip." Complete or delete the driver\'s ongoing trip first, or change their status with Edit if they are not actually on a trip. When a driver is deleted, their past trips are kept but become unassigned.\n' +
      '5. A driver must have status "available" to be selected when starting a trip. Completing or deleting an ongoing trip releases the driver back to available.\n' +
      'If saving fails, review highlighted fields and try again. Otherwise raise a support ticket with the driver name and exact error.',
  },
  {
    id: 'clients',
    title: 'Clients: add, edit, vendor type, GST and delete rules',
    category: 'clients',
    pages: ['/clients'],
    keywords: [
      'client', 'clients', 'customer', 'add client', 'new client', 'edit client',
      'delete client', 'remove client', 'vendor', 'vendor type', 'gst', 'gst number',
      'gstin', 'corporate', 'railway', 'hotel', 'individual', 'travel agency',
      'client email', 'duplicate email', 'client phone', 'cannot delete client',
    ],
    errorPatterns: [
      'reference this client', 'duplicate: email', 'email already exists',
      'client not found', 'client validation', 'gst',
    ],
    answer:
      'Managing clients (Clients page):\n' +
      '1. Click ADD CLIENT and fill in name and 10-digit phone (required). Email, vendor type, address and GST number are optional. Vendor types include Individual, Corporate, Railway, Hotel, Travel Agency and Other.\n' +
      '2. Email must be a valid address and is unique across clients — "Duplicate: email already exists" means that email is already used by another client. GST number (if entered) must be a valid 15-character GSTIN; the form validates the format.\n' +
      '3. Edit updates the existing client. Clients with bookings attached cannot be deleted: "Cannot delete — N booking(s) reference this client. Delete the bookings first." Delete those bookings first, then delete the client.\n' +
      '4. Clients are needed before creating a booking. If a client is not visible in the Booking form dropdown, make sure the client record was saved successfully.\n' +
      'If the form will not save, fix the highlighted fields. If the error persists, raise a support ticket with the client name and exact message.',
  },
  {
    id: 'bookings',
    title: 'Bookings: create, edit, status, vehicle lock and delete rules',
    category: 'bookings',
    pages: ['/bookings'],
    keywords: [
      'booking', 'bookings', 'rental', 'contract', 'rental type', 'daily', 'monthly',
      'per-km', 'per km', 'rate', 'advance', 'advance payment', 'booking status',
      'active booking', 'completed booking', 'cancelled booking', 'cancel booking',
      'change status', 'booking number', 'start date', 'end date', 'edit booking',
      'delete booking', 'remove booking', 'change vehicle', 'new booking',
      'cannot change the vehicle', 'ongoing trip',
    ],
    errorPatterns: [
      'cannot change the vehicle', 'booking already has trips recorded',
      'this booking already has an ongoing trip', 'cannot delete — this booking has an ongoing trip',
      'invalid or inactive booking', 'vehicle, client, rental type, rate and start date are required',
      'booking not found',
    ],
    answer:
      'Managing bookings (Bookings page):\n' +
      '1. Click ADD BOOKING and select a client and vehicle, rental type (daily, monthly or per-km), rate, start date, optional end date, advance payment and optional notes. Booking number is generated automatically. The booking must be active before you can start a trip on it.\n' +
      '2. Rate meaning: daily = amount per day; monthly = amount per month (trip earnings are prorated by days/30); per-km = amount per kilometre. Rental type and rate determine how trip earnings are calculated, so edit them carefully.\n' +
      '3. Use the status dropdown on a row to change a booking between active, completed and cancelled. A trip can only be started for an active booking.\n' +
      '4. Once a booking has any recorded trips, its vehicle cannot be changed: "Cannot change the vehicle — this booking already has trips recorded." Create a new booking for the other vehicle instead if needed.\n' +
      '5. Deleting a booking is blocked while it has an ongoing trip: "Cannot delete — this booking has an ongoing trip." Complete or delete the ongoing trip first. Deleting a booking with completed trips also permanently deletes those trips and their linked expenses.\n' +
      'If a booking form rejects a date, make sure end date is not earlier than start date. If a dropdown is empty, add the missing vehicle or client first. For any other error, raise a support ticket with the booking number and exact message.',
  },
  {
    id: 'trips-start',
    title: 'Starting a trip and fixing start-trip errors',
    category: 'trips',
    pages: ['/trips'],
    keywords: [
      'start trip', 'start a trip', 'new trip', 'create trip', 'begin trip',
      'logbook', 'digital logbook', 'start odometer', 'start date', 'start time',
      'journey from', 'journey to', 'select booking', 'assign driver', 'ongoing trip',
      'trip status', 'invalid or inactive booking', 'driver is not available',
      'booking already has an ongoing trip', 'start trip error', 'trip form',
    ],
    errorPatterns: [
      'invalid or inactive booking', 'this booking already has an ongoing trip',
      'driver is not available', 'booking, start date/time and start odometer are required',
    ],
    answer:
      'Starting a trip (Trips / Logbook page):\n' +
      '1. Click START TRIP. Choose an active booking from the dropdown (only active bookings are listed), set the start date/time and start odometer, optionally select an available driver, add journey from/to and notes, then save. Selecting a booking pre-fills the start odometer from the vehicle\'s current odometer if it is blank.\n' +
      '2. Requirements enforced by the app:\n' +
      '• "Invalid or inactive booking" — the selected booking is cancelled/completed or missing. Set the booking status to active on the Bookings page or choose another active booking.\n' +
      '• "This booking already has an ongoing trip" — complete or delete the existing ongoing trip for that booking before starting another.\n' +
      '• "Driver is not available" — the selected driver is on-trip or off-duty. Choose an available driver, or free the driver by completing/deleting their ongoing trip; assigning no driver is allowed.\n' +
      '3. On success the trip is created with status "ongoing", the vehicle becomes "rented" and the assigned driver becomes "on-trip".\n' +
      '4. An ongoing trip must be completed (or deleted) from the Trips table. If the form still fails, raise a support ticket with the booking number and exact error message.',
  },
  {
    id: 'trips-complete',
    title: 'Completing a trip, odometer errors and automatic calculations',
    category: 'trips',
    pages: ['/trips'],
    keywords: [
      'complete', 'complete trip', 'end trip', 'finish trip', 'finish', 'close trip',
      "won't complete", 'wont complete', 'not completing', 'cannot complete',
      "can't complete", 'unable to complete', 'end odometer', 'end date', 'end time',
      'end odometer must be greater', 'end date/time is invalid', 'trip is already completed',
      'complete button', 'driver payment expense', 'driver cost', 'trip earnings',
      'distance', 'duration', 'odometer', 'complete trip error',
    ],
    errorPatterns: [
      'end odometer must be greater than start odometer', 'end date/time is invalid',
      'trip is already completed', 'trip not found', 'end odometer',
    ],
    answer:
      'Completing a trip (Trips / Logbook page):\n' +
      '1. Find the row with status "ongoing" and click Complete. Enter end date/time, end odometer (and optional notes), then confirm. End date/time defaults to now if left blank.\n' +
      '2. Troubleshooting:\n' +
      '• "End odometer must be greater than start odometer" — enter a final reading higher than the trip\'s start odometer. If the start odometer was entered wrongly, edit the trip first, or complete using the correct higher reading.\n' +
      '• "End date/time is invalid" — the end date/time is earlier than the start date/time. Pick a valid end date/time after the trip started.\n' +
      '• "Trip is already completed" — only ongoing trips can be completed; use Edit instead to correct a completed trip\'s values.\n' +
      '3. On completion VC2 calculates distance (end − start odometer), duration, earnings (daily = days × rate; monthly = (days/30) × rate; per-km = distance × rate — partial days count as a full day), driver cost and overtime. It marks the trip completed, updates the vehicle odometer (taking the higher reading) and sets the vehicle and driver to available.\n' +
      '4. If driver cost is greater than zero, a "driver-payment" expense is created automatically for that vehicle and trip. Later edits to the completed trip recalculate the trip cost but do not update that expense — adjust or delete the driver-payment expense on the Expenses page if needed.\n' +
      'If completing still fails, raise a support ticket with the trip/booking number and exact message.',
  },
  {
    id: 'trip-edit-delete',
    title: 'Editing or deleting a trip',
    category: 'trips',
    pages: ['/trips'],
    keywords: [
      'edit trip', 'update trip', 'change trip', 'modify trip', 'reassign driver',
      'change driver', 'delete trip', 'remove trip', 'cancel trip', 'trip history',
      'trip calculations', 'earnings formula', 'overtime rule', '22:00', 'night trip',
      'trip expense deleted', 'delete trip expense',
    ],
    errorPatterns: ['trip not found', 'delete trip', 'driver is not available'],
    answer:
      'Editing and deleting trips (Trips / Logbook page):\n' +
      '1. Edit lets you change journey from/to, notes, start date/time, start odometer, end odometer (for completed trips) and the assigned driver. Start odometer/end odometer must satisfy end > start. Reassigning a driver releases the previous driver and sets the new driver\'s status appropriately.\n' +
      '2. For a completed trip, changing start/end values or driver recalculates distance, duration, earnings, driver cost and overtime. The auto-created driver-payment expense is not changed automatically — edit or delete that expense on the Expenses page to keep costs in sync.\n' +
      '3. Delete removes the trip permanently. If the trip is ongoing, the vehicle and assigned driver are released back to available first. All expenses linked to the trip are deleted as well.\n' +
      '4. Earnings rules: daily = ceil(days) × rate; monthly = (ceil(days)/30) × rate; per-km = distance × rate. Driver cost = standard hours × standard rate + overtime hours × overtime rate. Overtime applies beyond standard hours (default 12) and, when no overtime was recorded, one overtime hour is added for trips ending at or after 22:00 (trips ending after midnight are not given that special hour).\n' +
      'If a trip edit or delete fails, note the trip number and exact error and raise a support ticket.',
  },
  {
    id: 'expenses',
    title: 'Expenses, fuel calculation, filters and receipt upload errors',
    category: 'expenses',
    pages: ['/expenses'],
    keywords: [
      'expense', 'expenses', 'add expense', 'new expense', 'edit expense', 'delete expense',
      'fuel', 'litres', 'liters', 'price per litre', 'servicing', 'repair', 'insurance',
      'tyre', 'tire', 'driver payment', 'invoice', 'vendor', 'receipt', 'upload receipt',
      'receipt upload', 'jpg', 'png', 'webp', 'pdf', 'file too large', '5mb', 'filter expenses',
      'month filter', 'expense category', 'expense form', 'amount', 'expense not showing',
    ],
    errorPatterns: [
      'only jpg, png, webp and pdf files are allowed', 'file is too large',
      'max 5mb', 'could not load expenses', 'expense not found',
      'vehicle, category, amount, date and description are required',
    ],
    answer:
      'Managing expenses (Expenses page):\n' +
      '1. Click ADD EXPENSE and fill in vehicle, category, amount, date and description (required). Optional fields include vendor, invoice number, linked trip (filtered to trips for the selected vehicle) and a receipt file.\n' +
      '2. For the Fuel category, litres and price per litre fields appear; typing either one automatically calculates amount = litres × price per litre.\n' +
      '3. Receipt upload rules: only JPG, JPEG, PNG, WEBP and PDF files are accepted and the maximum size is 5 MB. "Only JPG, PNG, WEBP and PDF files are allowed" means the file extension/type is not supported — convert or choose a supported file. "File is too large (max 5MB)" means compress/resize the file before uploading.\n' +
      '4. Filters at the top let you choose a month or "All time", a vehicle and a category. If the current month has no expenses but older data exists, VC2 automatically switches the month filter to the latest expense month so data is visible.\n' +
      '5. Edit updates the row; Delete removes the row (the uploaded receipt file is not removed from server storage, but the row disappears from lists and totals).\n' +
      'If an expense will not save, fix all highlighted fields under "Please fix the errors below". If the list is empty, check the month/vehicle/category filters or click "All time". For other errors, raise a support ticket with the vehicle registration, date and exact message.',
  },
  {
    id: 'emi-payments',
    title: 'EMI Payments: mark paid, overdue rows, add/edit/delete installments',
    category: 'emi',
    pages: ['/emi'],
    keywords: [
      'emi', 'emi payments', 'emi page', 'mark paid', 'mark as paid', 'mark emi paid',
      'pay emi', 'paid date', 'transaction id',
      'transaction', 'overdue', 'overdue emi', 'installment', 'installment number',
      'due date', 'pending emi', 'pending', 'paid this month', 'due this month',
      'add emi', 'edit emi payment', 'delete emi', 'wrongly marked paid', 'undo paid',
      'emi not updating', 'emi summary', 'emi schedule',
    ],
    errorPatterns: [
      'emi payment not found', 'vehicle, installment number, amount and due date are required',
      'vehicle not found', 'duplicate', 'installmentnumber',
    ],
    answer:
      'Using the EMI Payments page:\n' +
      '1. The summary cards show Due This Month (unpaid installments due this month), Paid This Month (installments with a paid date this month) and Overdue Count (rows with status overdue or unpaid rows whose due date has passed).\n' +
      '2. To record a payment, find the installment row and click Mark Paid, then confirm. It sets the paid date to today (or the date you provide via the API) and status to paid. You can edit the row afterwards to correct the paid date or add a transaction ID.\n' +
      '3. ADD EMI manually creates an installment (vehicle, installment number, amount and due date required). Each vehicle can have only one row for a given installment number — a duplicate triggers a uniqueness error, so edit the existing row instead.\n' +
      '4. Edit allows correcting amount, due date, status, paid date and transaction ID. If a paid date is set, the row becomes paid automatically. Delete removes an installment row permanently.\n' +
      '5. Installments are normally generated automatically when a vehicle\'s Has EMI setup is saved; if the schedule is missing or wrong for a new vehicle with no paid rows, correct the EMI terms in Vehicles → Edit. If payments were already marked paid, the terms are locked — raise a support ticket with the vehicle registration and installment details instead.\n' +
      'If an EMI action fails, raise a support ticket with the vehicle registration, installment number and exact error message.',
  },
  {
    id: 'delete-rules',
    title: 'Why records cannot be deleted and how to resolve it',
    category: 'other',
    pages: ['/vehicles', '/drivers', '/clients', '/bookings', '/trips', '/expenses', '/emi'],
    keywords: [
      'cannot delete', "can't delete", 'unable to delete', 'delete blocked', 'delete error',
      'remove record', 'delete record', 'record in use', 'still referenced',
      'referenced by other data', 'foreign key', 'constraint', 'booking(s) reference',
      'reference this vehicle', 'reference this client', 'driver who is on a trip',
      'ongoing trip', 'delete rules', 'dependencies', 'why cant i delete',
    ],
    errorPatterns: [
      'cannot delete', 'cannot delete a driver who is on a trip', 'reference this vehicle',
      'reference this client', 'this booking has an ongoing trip',
      'still referenced by other data', 'cannot be changed or deleted',
      'foreign key constraint',
    ],
    answer:
      'VC2 protects related records from being deleted accidentally. Match your error to the fix below:\n' +
      '• Vehicle: "Cannot delete — N booking(s) reference this vehicle. Delete the bookings first." → Delete the booking(s) for that vehicle on the Bookings page, then delete the vehicle. Unpaid/paid EMI rows and expenses do not block vehicle deletion.\n' +
      '• Client: "Cannot delete — N booking(s) reference this client. Delete the bookings first." → Delete the client\'s booking(s) first, then delete the client.\n' +
      '• Driver: "Cannot delete a driver who is on a trip." → Complete or delete the ongoing trip on Trips / Logbook, or change the driver status in Edit if they are not actually on a trip. Past trips are kept but unassigned.\n' +
      '• Booking: "Cannot delete — this booking has an ongoing trip." → Complete or delete the ongoing trip first. Deleting a booking also deletes its completed trips and their linked expenses.\n' +
      '• Booking vehicle change: "Cannot change the vehicle — this booking already has trips recorded." → Keep the vehicle or create a new booking for the other vehicle.\n' +
      '• EMI terms: "EMI terms cannot be changed after installments have been paid." → Loan terms are locked once any installment is paid; raise a support ticket if correction is required.\n' +
      'If you see "This record is still referenced by other data", remove the linked records first. Still blocked? Raise a support ticket with the record type, number/name and the exact error message.',
  },
  {
    id: 'form-validation',
    title: 'Form validation errors: "Please fix the errors below" and required fields',
    category: 'technical',
    pages: ['/', '/vehicles', '/drivers', '/clients', '/bookings', '/trips', '/expenses', '/emi'],
    keywords: [
      'please fix the errors below', 'validation', 'validation error', 'required field',
      'required', 'invalid email', 'invalid phone', 'invalid gst', 'positive', 'number',
      'form wont save', "form won't save", 'cannot save', "can't save", 'unable to save',
      'field highlighted', 'red text', 'invalid value', 'check the form',
    ],
    errorPatterns: [
      'please fix the errors below', 'validation error', 'notnull violation',
      'is required', 'must be a valid', 'invalid data supplied', 'invalid input',
    ],
    answer:
      'When a form will not save, check the red helper text under each field — "Please fix the errors below" means one or more fields failed validation:\n' +
      '• Required fields: fill every field marked with an asterisk. Bookings require vehicle, client, rental type, rate and start date. Trips require booking, start date/time and start odometer. Expenses require vehicle, category, amount, date and description. EMI rows require vehicle, installment number, amount and due date.\n' +
      '• Phone: enter a 10-digit Indian mobile number starting with 6–9 (no spaces or country code in the form).\n' +
      '• Email: use a valid address like name@example.com; leave blank if optional.\n' +
      '• Numbers: amounts and rates must be positive numbers. End odometer must be greater than start odometer. Overtime rate must be at least the standard rate.\n' +
      '• Dates: booking end date cannot be earlier than start date; EMI due date, purchase date and expense date must be valid dates.\n' +
      '• GST: use a valid 15-character GSTIN format if provided.\n' +
      '• Duplicate values: registration number, licence number, client email, booking/trip numbers and vehicle+installment pairs must be unique — use a different value.\n' +
      'After correcting the fields, submit again. If the same error appears on valid input, note the page, record details and exact message and raise a support ticket.',
  },
  {
    id: 'technical-errors',
    title: 'Connection, loading, 401, 404 and 500 errors',
    category: 'technical',
    pages: ['/', '/login', '/support'],
    keywords: [
      'technical', 'error', 'not working', 'failed', 'failed to load', 'could not load',
      'could not load', 'api server', 'network error', 'connection', 'offline',
      'server down', 'blank page', 'page not loading', 'not loading', 'nothing happens',
      '500', '404', 'route not found', 'internal server error', 'failed to fetch',
      'network error', 'request failed', 'something went wrong', 'stuck', 'bug',
      'not saving', 'not updating', 'refresh', 'api', 'backend', 'server',
    ],
    errorPatterns: [
      'could not load', 'check that the api server is running', 'failed to fetch',
      'network error', 'route not found', 'internal server error', 'err_connection_refused',
      'econnrefused', 'timeout', 'request failed', 'axioserror', 'status code 500',
      'status code 404', 'status code 401',
    ],
    answer:
      'Troubleshooting loading and connection errors in VC2:\n' +
      '1. A message like "Could not load ... Check that the API server is running." or "Failed to fetch"/"Network error" means the browser could not reach the VC2 backend API. Confirm the API server is running on port 5000, the frontend is on port 3000, and the API URL configuration points to the correct backend, then refresh the page and sign in again.\n' +
      '2. If you see "Session expired – please sign in again", "Invalid or expired token" or are redirected to the login page with 401, your session is no longer valid. Sign in again.\n' +
      '3. "Internal Server Error" (500) means the API hit an unexpected problem. Refresh and retry once; if it keeps happening, raise a support ticket with the page, what you clicked, and the exact error message.\n' +
      '4. "Route not found" (404) usually means a wrong/outdated URL or an app version mismatch. Navigate back to the Dashboard and open the page from the sidebar.\n' +
      '5. If a button seems to do nothing or data looks stale, refresh the page and check the list again. For forms, look for red validation messages under fields.\n' +
      'Never share passwords, tokens, API keys, environment files or database details in a ticket — just the page, steps and visible error text.',
  },
  {
    id: 'duplicate-errors',
    title: 'Duplicate value errors: "Duplicate: field already exists"',
    category: 'technical',
    pages: ['/vehicles', '/drivers', '/clients', '/bookings', '/trips', '/emi'],
    keywords: [
      'duplicate', 'already exists', 'duplicate entry', 'unique', 'unique constraint',
      'duplicate registration', 'duplicate license', 'duplicate email', 'duplicate booking',
      'duplicate trip', 'duplicate emi', 'duplicate installment', 'same value',
    ],
    errorPatterns: [
      'duplicate:', 'already exists', 'unique constraint', 'unique violation',
      'registrationnumber already exists', 'licensenumber already exists',
      'email already exists',
    ],
    answer:
      'VC2 enforces unique values to prevent duplicate records. The message "Duplicate: <field> already exists" means another record already uses that value:\n' +
      '• registrationNumber (Vehicles) — each vehicle registration number must be unique. Find the existing vehicle in the Vehicles list or use a different/corrected registration number.\n' +
      '• licenseNumber (Drivers) — each driver licence number must be unique. Search the Drivers list before adding a new driver.\n' +
      '• email (Clients) — a client email can belong to only one client. Edit the existing client or leave email blank.\n' +
      '• bookingNumber / tripNumber — generated automatically; a very rare collision can be retried by saving again.\n' +
      '• EMI installment — a vehicle can have only one row for a given installment number. Edit the existing installment row on EMI Payments instead of adding a duplicate.\n' +
      'If the existing record is wrong or you cannot find it, raise a support ticket with the page, value you entered (not a password/token) and the exact error.',
  },
  {
    id: 'roles-permissions',
    title: 'Admin vs normal user roles and permissions',
    category: 'login',
    pages: ['/', '/support'],
    keywords: [
      'role', 'roles', 'admin', 'administrator', 'operator', 'user', 'normal user',
      'user login', 'admin login', 'user account', 'permission', 'permissions',
      'access', 'who can', 'admin access', 'make me admin', 'change role', 'my role',
      'admin only', 'admin access required', '403', 'forbidden', 'not allowed',
      'accounts', 'register account',
    ],
    errorPatterns: ['admin access required', 'forbidden', '403', 'not authorised', 'not authorized'],
    answer:
      'VC2 has two account roles and two login tabs on the Login page:\n' +
      '• User Login (normal user) — can use the fleet modules (vehicles, drivers, clients, bookings, trips, expenses, EMI), analytics, the Support Assistant and their own support tickets. A normal user account cannot sign in through the Admin Login tab.\n' +
      '• Admin Login — everything a normal user can do, plus the Support page shows all users\' tickets and admins can update ticket status, priority and resolution notes. Admin accounts must sign in through the Admin Login tab.\n' +
      'Your role is shown as a chip in the top-right navbar. You cannot change roles from inside the app; ask an administrator to adjust your account. "Admin access required" (403) means the action is restricted to admin accounts — ask an admin to perform it. New self-registered accounts default to the normal user role. Never share your account credentials with anyone.',
  },
  {
    id: 'support-tickets',
    title: 'Raising a support ticket and tracking it',
    category: 'other',
    pages: ['/support', '/'],
    keywords: [
      'support', 'ticket', 'tickets', 'raise', 'raise ticket', 'raise query',
      'raise to support', 'contact support', 'human support', 'help me', 'escalate',
      'escalation', 'support ticket', 'my tickets', 'ticket status', 'open ticket',
      'in-progress', 'resolved', 'closed', 'resolution notes', 'cannot find answer',
      'ai cant help', "ai can't help", 'talk to someone', 'report issue', 'feedback',
    ],
    errorPatterns: ['support ticket', 'raise to support'],
    answer:
      'Raising a query to support:\n' +
      '1. When the Support Assistant cannot solve your issue (or you see a "Raise to support" option), click it to open a short escalation form. Choose a category and priority, describe the issue, and submit.\n' +
      '2. You can also open the Support page from the left sidebar and create a ticket there at any time.\n' +
      '3. Helpful ticket details: the VC2 page you were on, what you were trying to do, the exact error message shown, and any record number (booking number, trip number, vehicle registration). Never include passwords, tokens, API keys or full payment card details.\n' +
      '4. After submitting, you receive a ticket number starting with SUP. Track your tickets on the Support page — statuses are open, in-progress, resolved and closed. Admins can update the status, priority and resolution notes.\n' +
      'If you cannot submit a ticket because of a technical error, try again after refreshing; if it still fails, contact your VC2 administrator directly.',
  },
  {
    id: 'document-expiry-alerts',
    title: 'Vehicle document expiry alerts (insurance, PUC, fitness, permit)',
    category: 'vehicles',
    pages: ['/vehicles', '/'],
    keywords: [
      'insurance expiry', 'insurance date', 'insurance renewal', 'puc', 'puc expiry',
      'pollution certificate', 'pollution', 'fitness', 'fitness expiry', 'permit',
      'permit expiry', 'document expiry', 'document alert', 'document alerts',
      'expiry alert', 'expiry alerts', 'expiring soon', 'expires in 30 days',
      'vehicle documents', 'documents expiring', 'expired document', 'expired insurance',
      'document dates', 'rc expiry',
    ],
    errorPatterns: ['document-alerts', 'expiry date', 'insuranceexpiry', 'pucexpiry'],
    answer:
      'Vehicle document expiry alerts:\n' +
      '1. Open Vehicles → Add Vehicle or Edit on an existing vehicle. The form has four optional date fields: Insurance Expiry, PUC Expiry, Fitness Expiry and Permit Expiry.\n' +
      '2. Save the vehicle. Alerts are calculated for any document that expires within the next 30 days or has already expired.\n' +
      '3. The Vehicles page shows document alerts at the top (expired in red, expiring soon in orange) and the Dashboard shows an alert summary too. The same data is available from GET /api/vehicles/document-alerts (optional ?days=N).\n' +
      '4. Expired documents have a negative "days left"; expiring documents show how many days remain. After renewal, edit the vehicle and update the expiry date to clear or extend the alert.\n' +
      'If an alert is missing, confirm the expiry date was saved on the vehicle; a blank date produces no alert.',
  },
  {
    id: 'odometer-warnings',
    title: 'Odometer warnings: lower reading or unusually large jump',
    category: 'trips',
    pages: ['/trips', '/vehicles', '/driver'],
    keywords: [
      'odometer warning', 'odometer warnings', 'odometer check', 'lower odometer',
      'lower reading', 'reading is lower', 'lower than last', 'odometer jump',
      'unusually far', 'unusual jump', 'odometer decreased', 'odometer typo',
      'wrong odometer', 'odometer confirmation', 'jump threshold', 'odometer reading',
      'odometer entry', 'smaller than the last', 'odometer went backwards',
      'reading went down', 'why does vc2 warn',
    ],
    errorPatterns: ['lower than the last recorded odometer', 'jumps unusually far'],
    answer:
      'Odometer checks warn about likely typos without blocking the save:\n' +
      '1. When you start a trip, complete a trip, edit a trip or update a vehicle\'s current odometer, VC2 compares the new reading with the last recorded odometer for that vehicle.\n' +
      '2. A warning appears if the new reading is lower than the last recorded one, or if it jumps more than 2000 km above the last recorded value. The default jump threshold can be changed by an administrator with the ODOMETER_JUMP_KM environment setting.\n' +
      '3. Warnings are shown inline on the form and as a toast after saving. The record is still saved because some jumps are genuine (for example after an odometer repair or replacement).\n' +
      '4. Please double-check the reading. If it was a typo, edit the trip or vehicle and enter the correct value; if the odometer was replaced, add a note explaining the jump.',
  },
  {
    id: 'damage-log',
    title: 'Damage log: before and after trip photos',
    category: 'trips',
    pages: ['/trips'],
    keywords: [
      'damage log', 'damage photo', 'damage photos', 'damage', 'before photo',
      'after photo', 'before trip photo', 'after trip photo', 'trip photos',
      'vehicle damage', 'scratch', 'dent', 'photo upload', 'upload photo',
      'damage evidence', 'inspection photo', 'condition photo',
    ],
    errorPatterns: [
      'phase must be either', 'photo file is required', 'a valid trip is required',
      'only jpg, png, webp and pdf files are allowed', 'file is too large',
    ],
    answer:
      'Recording damage photos for a trip (Trips / Logbook page):\n' +
      '1. On a trip row click the Damage Log button (camera icon) to open the damage log dialog for that trip.\n' +
      '2. Choose the phase: Before (inspection before the trip starts) or After (inspection after the trip ends). Add an optional description (for example "scratch on rear bumper") and select a photo.\n' +
      '3. The upload uses the same rules as expense receipts: JPG, JPEG, PNG, WEBP or PDF, maximum 5 MB. "Only JPG, PNG, WEBP and PDF files are allowed" means the file type is unsupported; "File is too large (max 5MB)" means compress the file first.\n' +
      '4. Each entry appears in the trip\'s damage log with its photo link and phase; use Delete to remove an entry. Deleting a trip or a booking also removes its damage log entries.\n' +
      'If a photo entry will not save, check that a phase and photo were selected and the file is within the size limits.',
  },
  {
    id: 'payment-tracker',
    title: 'Client payment tracker: billed, received and pending amounts',
    category: 'clients',
    pages: ['/payments', '/clients'],
    keywords: [
      'payment tracker', 'client payment', 'client payments', 'payments page',
      'amount billed', 'amount received', 'pending amount', 'pending payment',
      'outstanding', 'outstanding amount', 'receivable', 'record payment',
      'payment summary', 'partial payment', 'invoice number', 'client ledger',
      'record amount', 'payment entry', 'received amount',
      'owes me', 'still owes', 'client owes', 'amount owed', 'how much a client owes',
    ],
    errorPatterns: [
      'amount received cannot be more than amount billed',
      'booking does not belong to the selected client',
      'payment entry not found', 'client is required', 'amount billed is required',
      'date must be a valid date',
    ],
    answer:
      'Tracking client payments (Payments page):\n' +
      '1. Click ADD PAYMENT. Select the client, then optionally link one of that client\'s bookings. Enter Amount Billed (required), Amount Received (defaults to 0), Date (required), Invoice Number and Notes (optional).\n' +
      '2. Pending amount is calculated automatically as Amount Billed − Amount Received. Amount Received cannot be larger than Amount Billed — "Amount received cannot be more than amount billed" means reduce the received value or correct the billed amount.\n' +
      '3. Summary cards at the top show totals per client: Total Billed, Total Received and Total Pending. Rows can be filtered by client, and the table lists each payment with its pending amount.\n' +
      '4. Edit updates an entry (for example when the rest of the payment arrives); Delete removes it. A linked booking must belong to the selected client, otherwise VC2 returns "Booking does not belong to the selected client".\n' +
      '5. Use the WhatsApp button on a payment row to open a prefilled payment reminder for that client (see the WhatsApp share topic).',
  },
  {
    id: 'whatsapp-share',
    title: 'WhatsApp share links for trip summaries and payment reminders',
    category: 'clients',
    pages: ['/trips', '/payments'],
    keywords: [
      'whatsapp', 'whatsapp share', 'share trip', 'share trip summary', 'trip summary',
      'wa.me', 'payment reminder', 'send reminder', 'share link', 'whatsapp reminder',
      'send on whatsapp', 'whatsapp link', 'send payment reminder', 'share payment',
    ],
    errorPatterns: ['whatsapp', 'wa.me', 'phone number is missing', 'add a phone number'],
    answer:
      'WhatsApp share buttons (no paid API or automatic sending):\n' +
      '1. Trips / Logbook: each trip row has a WhatsApp button. It builds a prefilled wa.me link with the trip summary (trip number, vehicle, client, journey, distance and earnings) addressed to the client\'s phone number.\n' +
      '2. Payments: each payment row has a WhatsApp reminder button. It builds a prefilled message with the client name, invoice/billed amount and pending amount.\n' +
      '3. Clicking opens WhatsApp (wa.me) in a new tab with the message already typed — you still press Send in WhatsApp yourself. VC2 never sends messages automatically and needs no paid WhatsApp API.\n' +
      '4. Phone numbers: a 10-digit Indian number gets the +91 prefix automatically. If the client has no phone number, add one on the Clients page first (10-digit number starting 6–9).\n' +
      'If the WhatsApp link does not open, allow pop-ups for the VC2 site or copy the link and open it manually.',
  },
  {
    id: 'service-reminders',
    title: 'Service reminders by date or odometer reading',
    category: 'vehicles',
    pages: ['/reminders', '/vehicles', '/'],
    keywords: [
      'service reminder', 'service reminders', 'vehicle service', 'maintenance reminder',
      'service due', 'oil change', 'next service', 'due odometer', 'service alert',
      'reminder', 'reminders', 'complete reminder', 'reopen reminder', 'service schedule',
      'maintenance due', 'service overdue', 'reminder status',
    ],
    errorPatterns: [
      'set a due date and/or a due odometer reading', 'service reminder not found',
      'due odometer must be a number', 'due date must be a valid date',
    ],
    answer:
      'Service reminders (Service Reminders page):\n' +
      '1. Click ADD REMINDER, choose the vehicle, enter a title (for example "Oil change"), and set a Due Date and/or a Due Odometer reading — at least one of the two is required.\n' +
      '2. Status is calculated automatically: Overdue when the due date has passed or the vehicle\'s current odometer has reached the due odometer; Due Soon when the due date is within 30 days or the due odometer is within 500 km; otherwise Upcoming. Completed reminders are excluded from alerts.\n' +
      '3. Alerts for overdue and due-soon reminders appear on the Service Reminders page and in the Dashboard alert summary. The same list is available from GET /api/service-reminders/alerts.\n' +
      '4. Use Mark Complete when the service is done (sets the completion date), Reopen if it was completed by mistake, Edit to change the date/odometer, or Delete to remove it.\n' +
      'If a reminder is missing from alerts, check it is not marked completed and that at least one due value is set.',
  },
  {
    id: 'excel-export',
    title: 'Excel export for trips and expenses (.xlsx)',
    category: 'other',
    pages: ['/trips', '/expenses'],
    keywords: [
      'excel', 'export', 'export excel', 'export to excel', 'xlsx', 'spreadsheet',
      'download excel', 'download trips', 'download expenses', 'export trips',
      'export expenses', 'export report', 'accountant', 'download report',
      'export data', 'download data', 'excel file', 'excel download',
    ],
    errorPatterns: ['xlsx', 'export', 'download trips', 'download expenses'],
    answer:
      'Downloading trips and expenses as Excel (.xlsx):\n' +
      '1. Trips / Logbook: click EXPORT EXCEL to download all trips as vc2-trips-<date>.xlsx. The file includes trip/booking numbers, vehicle, client, driver, journey, start/end, odometer readings, distance, duration, overtime, earnings, driver cost, status and notes. The API endpoint also accepts optional vehicleId, clientId, status, from and to filters.\n' +
      '2. Expenses: click EXPORT EXCEL to download the expenses list as vc2-expenses-<date>.xlsx. The current vehicle, category and month/date filters are applied, and the file includes date, vehicle, trip number, category, amount, fuel litres, fuel price, vendor, invoice number and description.\n' +
      '3. The download is a real .xlsx workbook that opens in Excel, LibreOffice Calc or Google Sheets. Both normal user and admin accounts can export.\n' +
      '4. If nothing downloads, check that pop-ups/downloads are allowed and that you are signed in. The direct endpoints are GET /api/exports/trips.xlsx and GET /api/exports/expenses.xlsx.\n' +
      'This export covers Trips and Expenses only — bookings cannot be exported, and CSV/PDF reports, imports and a full database backup are not included.',
  },
  {
    id: 'driver-screen',
    title: 'Driver screen in English, Hindi and Gujarati',
    category: 'trips',
    pages: ['/driver'],
    keywords: [
      'driver screen', 'driver mode', 'driver page', 'hindi', 'gujarati', 'language',
      'driver language', 'start trip', 'end trip', 'upload bill', 'big buttons',
      'large buttons', 'driver view', 'multilingual', 'driver interface',
      'upload expense', 'driver start trip', 'driver end trip',
    ],
    errorPatterns: ['driver screen', 'upload bill', 'end trip'],
    answer:
      'The Driver Screen is a simplified screen for drivers at /driver (also linked in the sidebar):\n' +
      '1. Use the language buttons at the top to switch between English, हिन्दी (Hindi) and ગુજરાતી (Gujarati). The choice is remembered on this device.\n' +
      '2. The screen shows ongoing trips and active bookings with just three large buttons: Start Trip, End Trip and Upload Bill.\n' +
      '3. Start Trip: choose an active booking, enter the start odometer and optional journey from/to. End Trip: enter the end odometer to complete the ongoing trip (distance, duration and earnings are calculated as usual).\n' +
      '4. Upload Bill: choose the vehicle, category, amount, date and description and attach a receipt photo/PDF (same JPG/PNG/WEBP/PDF, max 5 MB rules as Expenses) to record an expense.\n' +
      '5. The driver must be signed in with a VC2 account; the same validation and odometer warnings as the main pages apply. If a trip cannot start, check the booking is active and has no ongoing trip.',
  },
  {
    id: 'missing-features',
    title: 'Features VC2 does not include (password reset, dark mode, PDF/print reports, mobile app)',
    category: 'other',
    pages: ['/'],
    keywords: [
      'csv', 'import', 'import data', 'backup', 'print', 'print report', 'print reports',
      'printable report', 'pdf report', 'pdf export', 'export pdf', 'export to pdf',
      'save as pdf', 'forgot password',
      'reset password', 'reset my password', 'forgot my password', 'change password',
      'change my password', 'password reset', 'notification', 'notifications',
      'email alert', 'send email', 'email client', 'send invoice', 'sms',
      'mobile app', 'android', 'ios', 'offline', 'dark mode', 'dark theme',
      'darkmode', 'invoice pdf',
      'online payment', 'payment gateway', 'razorpay', 'stripe', 'integration',
      'api access', 'two factor', '2fa', 'automatic whatsapp',
    ],
    errorPatterns: ['not supported', 'not available', 'feature not available'],
    answer:
      'Some features are not built into this version of VC2:\n' +
      '• Trips and Expenses can be exported to Excel (.xlsx) from their pages, and WhatsApp share links are available on Trips and Payments. There is no CSV/PDF export/import, backup download or PDF report generator.\n' +
      '• There is no self-service password reset or change-password screen — an administrator must help with account credentials.\n' +
      '• There are no automated email/SMS/WhatsApp notifications; WhatsApp sharing opens a prefilled message that you send yourself. EMI, document expiry and service reminder alerts are shown inside the app.\n' +
      '• There is no mobile app, offline mode, dark mode toggle, online payment gateway or public API integration for customers.\n' +
      '• There is no two-factor authentication.\n' +
      'If you need one of these capabilities, raise a support ticket describing the workflow you need so the team can review it. I can still help with everything the current VC2 screens support.',
  },
  {
    id: 'ai-assistant-privacy',
    title: 'How the Support Assistant works, scope and privacy',
    category: 'other',
    pages: ['/support'],
    keywords: [
      'assistant', 'ai', 'chatbot', 'bot', 'privacy', 'data', 'safe', 'scope',
      'outside', 'off topic', 'off-topic', 'jailbreak', 'system prompt', 'instructions',
      'what can you answer', 'what do you know', 'are you human', 'who are you',
      'what are you', 'your rules', 'limited', 'limitations',
    ],
    errorPatterns: ['outside the scope', 'only help with vc2'],
    answer:
      'The VC2 Support Assistant is built into this app to help with VC2 only: navigating the screens, understanding fields and calculations, and troubleshooting errors and how to fix them. It refuses requests outside VC2, attempts to change its role or bypass rules, and requests to reveal internal instructions.\n' +
      'Privacy: the assistant does not need passwords, login tokens, API keys, environment values, database details or other people\'s personal data. Do not paste them into chat. Before any optional external AI processing, the backend restricts input to the sanitized question, an allowlisted VC2 page name, a redacted visible error message, recent user messages and approved VC2 knowledge excerpts. The sanitized user question is included for every in-scope VC2 question (even when no knowledge excerpt matches); out-of-scope, jailbreak and prompt-extraction requests are refused before any external AI call. Visible emails, phone numbers, GST numbers, tokens, password-like values and secret configurations are redacted, and messages are length-limited.\n' +
      'If the assistant cannot answer or you need a person, raise a support ticket from the chat or the Support page. Never include credentials in a ticket.',
  },
];

/**
 * Infer a ticket category from text and the current page.
 */
function inferSupportCategory(text = '', pagePath = null) {
  const q = String(text || '').toLowerCase();
  const rules = [
    [/\b(login|sign ?in|password|session|token|log ?out|locked out)\b/, 'login'],
    [/\b(vehicle|vehicles|car|cars|registration|odometer|fleet)\b/, 'vehicles'],
    [/\b(driver|drivers|licence|license|overtime)\b/, 'drivers'],
    [/\b(client|clients|customer|customers|vendor|gst)\b/, 'clients'],
    [/\b(booking|bookings|rental|contract)\b/, 'bookings'],
    [/\b(trip|trips|logbook|journey)\b/, 'trips'],
    [/\b(expense|expenses|fuel|receipt|servicing|repair|insurance|tyre)\b/, 'expenses'],
    [/\b(emi|installment|installments|loan|overdue)\b/, 'emi'],
    [/\b(payment tracker|client payment|amount billed|amount received|pending amount|outstanding|receivable|invoice number|payments page|whatsapp)\b/, 'clients'],
    [/\b(service reminder|service reminders|reminder|reminders)\b/, 'vehicles'],
    [/\b(analytics|dashboard|break[- ]?even|profit|margin|report)\b/, 'analytics'],
    [/\b(technical|server|api|500|404|network|loading|not working|error)\b/, 'technical'],
  ];
  for (const [pattern, category] of rules) {
    if (pattern.test(q)) return category;
  }
  if (pagePath && PAGE_SUPPORT_CATEGORY[pagePath] && PAGE_SUPPORT_CATEGORY[pagePath] !== 'other') {
    return PAGE_SUPPORT_CATEGORY[pagePath];
  }
  if (/\b(navigate|navigation|sidebar|menu|page|support|ticket)\b/.test(q)) return 'navigation';
  return 'other';
}

module.exports = {
  KNOWLEDGE_BASE,
  PAGE_LABELS,
  PAGE_SUPPORT_CATEGORY,
  inferSupportCategory,
};
