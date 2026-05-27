/**
 * VC2 Seed Data
 * Matches exactly the 7 vehicles from your Excel logbook.
 * Run:  node seeders/runSeed.js
 */

// ── USERS ──────────────────────────────────────────────────────────────────────
exports.users = [
  { username: 'admin',    email: 'admin@vc2fleet.com',    password: 'Admin@123',   role: 'admin'    },
  { username: 'operator', email: 'operator@vc2fleet.com', password: 'Operator@123',role: 'operator' },
];

// ── VEHICLES (7 cars from Excel) ──────────────────────────────────────────────
exports.vehicles = [
  {
    registrationNumber: 'GJ01AB1234',
    model: 'Innova Crysta 2.4V MT',
    year: 2022, color: 'Pearl White', seatingCapacity: 7,
    fuelType: 'diesel', purchaseDate: '2022-03-15',
    purchasePrice: 2450000, currentOdometer: 56970,
    status: 'available',
    hasEmi: true, emiLoanAmount: 1800000, emiInterestRate: 8.5,
    emiTenureMonths: 48, emiStartDate: '2022-04-01', emiPaidInstallments: 24,
    notes: 'Primary airport transfer vehicle',
  },
  {
    registrationNumber: 'GJ01CD5678',
    model: 'HyCross VX 8-Seater',
    year: 2023, color: 'Platinum White', seatingCapacity: 8,
    fuelType: 'hybrid', purchaseDate: '2023-06-10',
    purchasePrice: 3200000, currentOdometer: 38450,
    status: 'available',
    hasEmi: true, emiLoanAmount: 2500000, emiInterestRate: 8.0,
    emiTenureMonths: 60, emiStartDate: '2023-07-01', emiPaidInstallments: 9,
    notes: 'Corporate group bookings — 8 pax',
  },
  {
    registrationNumber: 'GJ01EF9012',
    model: 'Toyota Fortuner 2.8 4x4',
    year: 2022, color: 'Phantom Brown', seatingCapacity: 7,
    fuelType: 'diesel', purchaseDate: '2022-08-20',
    purchasePrice: 4100000, currentOdometer: 42300,
    status: 'rented',
    hasEmi: true, emiLoanAmount: 3200000, emiInterestRate: 9.0,
    emiTenureMonths: 60, emiStartDate: '2022-09-01', emiPaidInstallments: 18,
    notes: 'Premium tier — Fortuner',
  },
  {
    registrationNumber: 'GJ01GH3456',
    model: 'Rumion V MT 7-Str',
    year: 2023, color: 'Silver Metallic', seatingCapacity: 7,
    fuelType: 'petrol', purchaseDate: '2023-01-05',
    purchasePrice: 1450000, currentOdometer: 29800,
    status: 'available',
    hasEmi: false,
    notes: 'Budget tier — Rumion White',
  },
  {
    registrationNumber: 'GJ01IJ7890',
    model: 'Rumion V MT 7-Str (Blue)',
    year: 2023, color: 'Blue Metallic', seatingCapacity: 7,
    fuelType: 'petrol', purchaseDate: '2023-02-18',
    purchasePrice: 1480000, currentOdometer: 18200,
    status: 'available',
    hasEmi: false,
    notes: 'Budget tier — Rumion Blue',
  },
  {
    registrationNumber: 'GJ01KL2345',
    model: 'HyCross Hybrid VX 8S',
    year: 2024, color: 'Celestial Black', seatingCapacity: 8,
    fuelType: 'hybrid', purchaseDate: '2024-01-12',
    purchasePrice: 3350000, currentOdometer: 12400,
    status: 'available',
    hasEmi: true, emiLoanAmount: 2800000, emiInterestRate: 8.25,
    emiTenureMonths: 60, emiStartDate: '2024-02-01', emiPaidInstallments: 2,
    notes: 'Newest hybrid — premium group bookings',
  },
  {
    registrationNumber: 'GJ01MN6789',
    model: 'Urban Cruiser Hyryder',
    year: 2023, color: 'Enticing Silver', seatingCapacity: 5,
    fuelType: 'hybrid', purchaseDate: '2023-09-01',
    purchasePrice: 1920000, currentOdometer: 24500,
    status: 'maintenance',
    hasEmi: true, emiLoanAmount: 1500000, emiInterestRate: 8.75,
    emiTenureMonths: 36, emiStartDate: '2023-10-01', emiPaidInstallments: 6,
    notes: 'Compact SUV — city transfers',
  },
];

// ── DRIVERS ───────────────────────────────────────────────────────────────────
exports.drivers = [
  { name: 'Ramesh Patel',   phone: '9876543210', licenseNumber: 'GJ0120200012345', licenseExpiry: '2027-06-30', address: 'Ahmedabad, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Suresh Sharma',  phone: '9765432109', licenseNumber: 'GJ0119990023456', licenseExpiry: '2026-12-31', address: 'Gandhinagar, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Vikram Singh',   phone: '9654321098', licenseNumber: 'GJ0120180034567', licenseExpiry: '2025-09-15', address: 'Surat, Gujarat', standardRate: 220, overtimeRate: 330, standardHours: 12, status: 'on-trip'   },
  { name: 'Mukesh Joshi',   phone: '9543210987', licenseNumber: 'GJ0120210045678', licenseExpiry: '2028-03-20', address: 'Ahmedabad, Gujarat', standardRate: 200, overtimeRate: 300, standardHours: 12, status: 'available' },
  { name: 'Dinesh Kumar',   phone: '9432109876', licenseNumber: 'GJ0120160056789', licenseExpiry: '2026-07-10', address: 'Vadodara, Gujarat', standardRate: 180, overtimeRate: 270, standardHours: 12, status: 'available' },
  { name: 'Harish Verma',   phone: '9321098765', licenseNumber: 'GJ0120220067890', licenseExpiry: '2029-01-25', address: 'Ahmedabad, Gujarat', standardRate: 220, overtimeRate: 330, standardHours: 12, status: 'available' },
];

// ── CLIENTS ───────────────────────────────────────────────────────────────────
exports.clients = [
  { name: 'Indian Railways',          phone: '7900000001', email: 'booking@indianrailways.gov.in', vendorType: 'Railway',   address: 'Railway Station, Ahmedabad', gstNumber: '24AAACI0000A1Z5' },
  { name: 'Gujral Enterprises',       phone: '9800000002', email: 'gujral@gujralent.com',          vendorType: 'Corporate', address: 'SG Highway, Ahmedabad'      },
  { name: 'Adani Group Travel',       phone: '9700000003', email: 'travel@adanigroup.com',          vendorType: 'Corporate', address: 'Shantigram, Ahmedabad',      gstNumber: '24AABCA0472L1ZP' },
  { name: 'Hotel Grand Hyatt',        phone: '7900000004', email: 'concierge@grandhyatt.com',       vendorType: 'Hotel',     address: 'Judges Bungalow Rd, Ahmedabad' },
  { name: 'Torrent Pharmaceuticals',  phone: '9600000005', email: 'fleet@torrentpharma.com',        vendorType: 'Corporate', address: 'Torrent House, Ahmedabad',   gstNumber: '24AABCT1234M1ZE' },
  { name: 'Walk-in Customer',         phone: '9000000006', email: null,                             vendorType: 'Individual',address: 'Ahmedabad, Gujarat' },
];

// ── BOOKINGS (one per vehicle for the test month) ────────────────────────────
// vehicleIdx and clientIdx are 0-based references to the arrays above
exports.bookingTemplates = [
  { vehicleIdx: 0, clientIdx: 0, rentalType: 'daily',    rate: 3500,  startDate: '2026-03-01', notes: 'Innova for Railway staff transfers' },
  { vehicleIdx: 1, clientIdx: 2, rentalType: 'monthly',  rate: 90000, startDate: '2026-03-01', notes: 'HyCross monthly corporate contract' },
  { vehicleIdx: 2, clientIdx: 3, rentalType: 'daily',    rate: 5500,  startDate: '2026-03-01', notes: 'Fortuner hotel guest transfers' },
  { vehicleIdx: 3, clientIdx: 1, rentalType: 'daily',    rate: 2500,  startDate: '2026-03-01', notes: 'Rumion White daily contract' },
  { vehicleIdx: 4, clientIdx: 1, rentalType: 'daily',    rate: 2500,  startDate: '2026-03-01', notes: 'Rumion Blue daily contract' },
  { vehicleIdx: 5, clientIdx: 4, rentalType: 'monthly',  rate: 95000, startDate: '2026-03-01', notes: 'HyCross Hybrid premium monthly' },
  { vehicleIdx: 6, clientIdx: 5, rentalType: 'per-km',   rate: 18,    startDate: '2026-03-01', notes: 'Hyryder per-km walk-in' },
];

// ── TRIPS (realistic March 2026 logbook entries) ──────────────────────────────
// bookingIdx: 0-based index into bookingTemplates
exports.tripTemplates = [
  // Innova Crysta — Railway trips
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-01T10:00:00', endDateTime:'2026-03-01T22:00:00', startOdometer:56764, endOdometer:56970, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Gandhinagar Secretariat' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-02T11:00:00', endDateTime:'2026-03-02T23:00:00', startOdometer:56970, endOdometer:57180, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Sabarmati Ashram' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-07T09:00:00', endDateTime:'2026-03-07T21:30:00', startOdometer:57180, endOdometer:57420, journeyFrom:'Kalupur Station',       journeyTo:'Kevadia Colony' },
  { bookingIdx:0, driverIdx:0, startDateTime:'2026-03-14T09:30:00', endDateTime:'2026-03-14T21:00:00', startOdometer:57420, endOdometer:57600, journeyFrom:'Ahmedabad Rly Station', journeyTo:'Anand' },

  // HyCross VX — Adani monthly
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-03T08:00:00', endDateTime:'2026-03-03T20:00:00', startOdometer:38450, endOdometer:38620, journeyFrom:'Shantigram',           journeyTo:'Mundra Port' },
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-10T07:30:00', endDateTime:'2026-03-10T22:00:00', startOdometer:38620, endOdometer:38900, journeyFrom:'Adani HQ Ahmedabad',   journeyTo:'Hazira Port Surat' },
  { bookingIdx:1, driverIdx:1, startDateTime:'2026-03-18T09:00:00', endDateTime:'2026-03-18T19:30:00', startOdometer:38900, endOdometer:39050, journeyFrom:'Adani HQ',             journeyTo:'Gandhinagar GIFT City' },

  // Fortuner — Hotel Grand Hyatt
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-05T14:00:00', endDateTime:'2026-03-05T22:30:00', startOdometer:42300, endOdometer:42480, journeyFrom:'Hotel Grand Hyatt',    journeyTo:'Ahmedabad Airport' },
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-12T06:00:00', endDateTime:'2026-03-12T20:00:00', startOdometer:42480, endOdometer:42750, journeyFrom:'Ahmedabad Airport',    journeyTo:'Udaipur City Palace' },
  { bookingIdx:2, driverIdx:2, startDateTime:'2026-03-20T10:00:00', endDateTime:'2026-03-20T23:45:00', startOdometer:42750, endOdometer:42990, journeyFrom:'Hotel Grand Hyatt',    journeyTo:'Dwarka Temple' },

  // Rumion White — Gujral daily
  { bookingIdx:3, driverIdx:3, startDateTime:'2026-03-07T13:00:00', endDateTime:'2026-03-08T00:15:00', startOdometer:29800, endOdometer:29856, journeyFrom:'Gujral Office SG Hwy', journeyTo:'Unjha' },
  { bookingIdx:3, driverIdx:3, startDateTime:'2026-03-15T10:00:00', endDateTime:'2026-03-15T22:00:00', startOdometer:29856, endOdometer:29960, journeyFrom:'Gujral Office',        journeyTo:'Mehsana' },

  // Rumion Blue — Gujral daily
  { bookingIdx:4, driverIdx:4, startDateTime:'2026-03-08T09:00:00', endDateTime:'2026-03-08T21:30:00', startOdometer:18200, endOdometer:18380, journeyFrom:'Gujral Office',        journeyTo:'Himmatnagar' },
  { bookingIdx:4, driverIdx:4, startDateTime:'2026-03-16T08:30:00', endDateTime:'2026-03-16T20:00:00', startOdometer:18380, endOdometer:18540, journeyFrom:'Gujral Office',        journeyTo:'Palanpur' },

  // HyCross Hybrid — Torrent monthly
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-04T08:00:00', endDateTime:'2026-03-04T19:00:00', startOdometer:12400, endOdometer:12550, journeyFrom:'Torrent Pharma',       journeyTo:'Vadodara Plant' },
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-11T07:00:00', endDateTime:'2026-03-11T21:00:00', startOdometer:12550, endOdometer:12780, journeyFrom:'Torrent Pharma',       journeyTo:'Bharuch' },
  { bookingIdx:5, driverIdx:5, startDateTime:'2026-03-19T09:00:00', endDateTime:'2026-03-19T20:30:00', startOdometer:12780, endOdometer:12920, journeyFrom:'Torrent Pharma HQ',    journeyTo:'Ankleshwar' },

  // Hyryder — per-km walk-in
  { bookingIdx:6, driverIdx:0, startDateTime:'2026-03-06T10:00:00', endDateTime:'2026-03-06T17:00:00', startOdometer:24500, endOdometer:24640, journeyFrom:'Ahmedabad City',       journeyTo:'Akshardham Gandhinagar' },
  { bookingIdx:6, driverIdx:0, startDateTime:'2026-03-13T09:00:00', endDateTime:'2026-03-13T19:00:00', startOdometer:24640, endOdometer:24800, journeyFrom:'Ahmedabad City',       journeyTo:'Nal Sarovar' },
];

// ── EXPENSES (fuel fill-ups + maintenance from the Excel) ─────────────────────
// vehicleIdx references vehicles array above
exports.expenseTemplates = [
  // Innova fuel (45L = ₹4140 as per your Excel row March 13)
  { vehicleIdx:0, category:'fuel',      amount:4140, fuelLitres:45, fuelPricePerLitre:92, date:'2026-03-13', description:'Diesel fill-up — HPCL Pump', vendor:'HPCL Navrangpura' },
  { vehicleIdx:0, category:'fuel',      amount:2760, fuelLitres:30, fuelPricePerLitre:92, date:'2026-03-01', description:'Diesel fill-up start of month',  vendor:'BPCL Kalupur' },
  // Innova servicing
  { vehicleIdx:0, category:'servicing', amount:5500, date:'2026-03-10', description:'30,000 km service — oil + filter change', vendor:'Toyota Service Ahmedabad', invoiceNumber:'TSA-2026-0310' },

  // HyCross fuel
  { vehicleIdx:1, category:'fuel',      amount:3200, fuelLitres:40, fuelPricePerLitre:80, date:'2026-03-05', description:'Petrol top-up hybrid', vendor:'Indian Oil SG Hwy' },
  { vehicleIdx:1, category:'fuel',      amount:2400, fuelLitres:30, fuelPricePerLitre:80, date:'2026-03-15', description:'Petrol hybrid top-up',  vendor:'Indian Oil Sola' },

  // Fortuner fuel
  { vehicleIdx:2, category:'fuel',      amount:5060, fuelLitres:55, fuelPricePerLitre:92, date:'2026-03-08', description:'Diesel full tank', vendor:'HPCL Navarangpura' },
  { vehicleIdx:2, category:'repair',    amount:3200, date:'2026-03-04', description:'Front tyre replacement — left', vendor:'Ceat Tyre Centre', invoiceNumber:'CTC-2026-044' },
  { vehicleIdx:2, category:'insurance', amount:12000, date:'2026-03-01', description:'Comprehensive insurance renewal', vendor:'TATA AIG', invoiceNumber:'TATA-INS-2026-F' },

  // Rumion White fuel
  { vehicleIdx:3, category:'fuel',      amount:2300, fuelLitres:25, fuelPricePerLitre:92, date:'2026-03-07', description:'Diesel fill-up', vendor:'BPCL SG Hwy' },

  // Rumion Blue fuel
  { vehicleIdx:4, category:'fuel',      amount:1840, fuelLitres:20, fuelPricePerLitre:92, date:'2026-03-08', description:'Diesel fill-up', vendor:'HPCL Bopal' },

  // HyCross Hybrid fuel
  { vehicleIdx:5, category:'fuel',      amount:2000, fuelLitres:25, fuelPricePerLitre:80, date:'2026-03-06', description:'Hybrid petrol', vendor:'Indian Oil Prahlad Nagar' },

  // Hyryder fuel
  { vehicleIdx:6, category:'fuel',      amount:1600, fuelLitres:20, fuelPricePerLitre:80, date:'2026-03-06', description:'Hybrid petrol top-up', vendor:'Indian Oil Bodakdev' },
  { vehicleIdx:6, category:'servicing', amount:4800, date:'2026-03-02', description:'First free service at 20,000 km', vendor:'Toyota Service Ahmedabad', invoiceNumber:'TSA-2026-0302' },
];
