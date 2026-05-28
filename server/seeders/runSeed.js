/**
 * VC2 Database Seeder
 * Run from the server/ directory:
 *   node seeders/runSeed.js
 *
 * This will:
 *  1. Sync all models (create tables)
 *  2. Insert 7 vehicles, 6 drivers, 6 clients
 *  3. Create 7 bookings (one per vehicle)
 *  4. Insert 18 completed trips with calculated financials
 *  5. Insert fuel + maintenance expenses
 *  6. Generate EMI payment schedules
 */

require('dotenv').config();
const { sequelize, User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment } = require('../models');
const { calculateEMI, calculateTripEarnings, calculateDriverCost } = require('../utils/calculations');
const { getDaysBetween } = require('../utils/dateHelpers');
const seed = require('./seedData');

async function run() {
  console.log('\n🌱  VC2 Seeder starting...');

  // 1. Sync schema
  await sequelize.sync({ force: true });
  console.log('✅  Tables created (force sync)');

  // 2. Users
  for (const u of seed.users) await User.create(u);
  console.log('✅  Users seeded');

  // 3. Vehicles + EMI schedules
  const vehicles = [];
  for (const v of seed.vehicles) {
    const data = { ...v };
    if (data.hasEmi) {
      data.emiMonthlyInstallment = calculateEMI(data.emiLoanAmount, data.emiInterestRate, data.emiTenureMonths);
    }
    const veh = await Vehicle.create(data);
    if (veh.hasEmi) {
      const schedule = [];
      for (let i = 1; i <= veh.emiTenureMonths; i++) {
        const d = new Date(veh.emiStartDate);
        d.setMonth(d.getMonth() + i - 1);
        const isPaid = i <= veh.emiPaidInstallments;
        schedule.push({
          vehicleId: veh.id, installmentNumber: i,
          amount: veh.emiMonthlyInstallment,
          dueDate: d.toISOString().split('T')[0],
          status: isPaid ? 'paid' : (d < new Date() ? 'overdue' : 'pending'),
          paidDate: isPaid ? d.toISOString().split('T')[0] : null,
        });
      }
      await EMIPayment.bulkCreate(schedule);
    }
    vehicles.push(veh);
  }
  console.log('✅  Vehicles + EMI schedules seeded (', vehicles.length, 'vehicles )');

  // 4. Drivers
  const drivers = [];
  for (const d of seed.drivers) drivers.push(await Driver.create(d));
  console.log('✅  Drivers seeded');

  // 5. Clients
  const clients = [];
  for (const c of seed.clients) clients.push(await Client.create(c));
  console.log('✅  Clients seeded');

  // 6. Bookings
  const bookings = [];
  for (const b of seed.bookingTemplates) {
    bookings.push(await Booking.create({
      bookingNumber: 'BK' + Math.floor(100000 + Math.random() * 900000),
      vehicleId: vehicles[b.vehicleIdx].id,
      clientId:  clients[b.clientIdx].id,
      rentalType: b.rentalType,
      rate: b.rate,
      startDate: b.startDate,
      status: 'active',
      notes: b.notes,
    }));
  }
  console.log('✅  Bookings seeded');

  // 7. Trips (completed, with calculations)
  let tripCount = 0;
  for (const tmpl of seed.tripTemplates) {
    const booking = bookings[tmpl.bookingIdx];
    const driver  = drivers[tmpl.driverIdx];
    const distKm  = tmpl.endOdometer - tmpl.startOdometer;
    const tripData = { ...tmpl, distanceKm: distKm, endDateTime: tmpl.endDateTime };

    const earnings = calculateTripEarnings(
      { rentalType: booking.rentalType, rate: booking.rate },
      { distanceKm: distKm, startDateTime: tmpl.startDateTime, endDateTime: tmpl.endDateTime }
    );
    const { driverCost, overtimeHours } = calculateDriverCost(
      { startDateTime: tmpl.startDateTime, endDateTime: tmpl.endDateTime },
      driver
    );
    const durationHours = (new Date(tmpl.endDateTime) - new Date(tmpl.startDateTime)) / 3600000;

    await Trip.create({
      tripNumber:    'TR' + Math.floor(100000 + Math.random() * 900000),
      bookingId:     booking.id,
      driverId:      driver.id,
      journeyFrom:   tmpl.journeyFrom,
      journeyTo:     tmpl.journeyTo,
      startDateTime: tmpl.startDateTime,
      endDateTime:   tmpl.endDateTime,
      startOdometer: tmpl.startOdometer,
      endOdometer:   tmpl.endOdometer,
      distanceKm:    distKm,
      durationHours: +durationHours.toFixed(2),
      overtimeHours,
      earnings,
      driverCost,
      status: 'completed',
    });

    // Create driver-payment expense
    await Expense.create({
      vehicleId:   vehicles[seed.bookingTemplates[tmpl.bookingIdx].vehicleIdx].id,
      category:    'driver-payment',
      amount:      driverCost,
      date:        tmpl.endDateTime.split('T')[0],
      description: 'Driver pay — ' + driver.name,
    });

    // Update vehicle odometer
    await Vehicle.update(
      { currentOdometer: tmpl.endOdometer },
      { where: { id: vehicles[seed.bookingTemplates[tmpl.bookingIdx].vehicleIdx].id } }
    );

    tripCount++;
  }
  console.log('✅  Trips seeded (' + tripCount + ' completed trips)');

  // 8. Fuel + maintenance expenses
  for (const e of seed.expenseTemplates) {
    await Expense.create({
      vehicleId:         vehicles[e.vehicleIdx].id,
      category:          e.category,
      amount:            e.amount,
      fuelLitres:        e.fuelLitres,
      fuelPricePerLitre: e.fuelPricePerLitre,
      date:              e.date,
      description:       e.description,
      vendor:            e.vendor,
      invoiceNumber:     e.invoiceNumber,
    });
  }
  console.log('✅  Expenses seeded');

  // 9. Summary
  const totalIncome   = seed.tripTemplates.reduce((s, t) => {
    const b = seed.bookingTemplates[t.bookingIdx];
    return s + calculateTripEarnings({ rentalType: b.rentalType, rate: b.rate }, { distanceKm: t.endOdometer - t.startOdometer, startDateTime: t.startDateTime, endDateTime: t.endDateTime });
  }, 0);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚗  VC2 Seed Complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Vehicles  :', vehicles.length);
  console.log('  Drivers   :', drivers.length);
  console.log('  Clients   :', clients.length);
  console.log('  Bookings  :', bookings.length);
  console.log('  Trips     :', tripCount);
  console.log('  Est. Income:', '₹' + totalIncome.toLocaleString('en-IN'));
  console.log('\n  Login credentials:');
  console.log('  Admin    → admin@vc2fleet.com  / Admin@123');
  console.log('  Operator → operator@vc2fleet.com / Operator@123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await sequelize.close();
}

run().catch(err => { console.error('❌  Seed failed:', err); process.exit(1); });
