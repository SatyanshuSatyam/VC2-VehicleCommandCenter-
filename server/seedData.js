const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const path = require('path');

// This project uses Sequelize models (not Mongoose). The seed script will use the
// sequelize models to insert data. Keep this script minimal and safe: it will
// only insert data when vehicles collection is empty.

const { sequelize } = require('./config/database');
const { User, Vehicle, Driver, Client, Booking, Trip, Expense, EMIPayment } = require('./models');

const seed = async () => {
  await sequelize.authenticate();
  console.log('Connected to DB via Sequelize');

  const vehicleCount = await Vehicle.count();
  if (vehicleCount > 0) {
    console.log('Data already exists. Skipping seed.');
    process.exit(0);
  }

  // Users
  const pwd1 = await bcrypt.hash('Admin@123', 10);
  const pwd2 = await bcrypt.hash('Manager@123', 10);
  const users = await User.bulkCreate([
    { name: 'Admin User', email: 'admin@vc2.com', password: pwd1, role: 'admin' },
    { name: 'Manager User', email: 'manager@vc2.com', password: pwd2, role: 'manager' },
  ]);

  // Vehicles
  const vehicles = await Vehicle.bulkCreate([
    { registrationNumber: 'MH12AB1234', model: 'Innova Crysta', year:2021, type:'SUV', fuelType:'diesel', seatingCapacity:7, status:'available', purchaseDate:'2021-03-15', purchasePrice:1850000 },
    { registrationNumber: 'MH12CD5678', model: 'Ertiga', year:2022, type:'MPV', fuelType:'cng', seatingCapacity:7, status:'available', purchaseDate:'2022-07-20', purchasePrice:950000 },
    { registrationNumber: 'MH14EF9012', model: 'Nexon EV', year:2023, type:'SUV', fuelType:'electric', seatingCapacity:5, status:'available', purchaseDate:'2023-01-10', purchasePrice:1650000 },
    { registrationNumber: 'MH01GH3456', model: 'City', year:2020, type:'Sedan', fuelType:'petrol', seatingCapacity:5, status:'maintenance', purchaseDate:'2020-11-05', purchasePrice:1100000 },
    { registrationNumber: 'MH02IJ7890', model: 'Traveller 17', year:2021, type:'Tempo Traveller', fuelType:'diesel', seatingCapacity:17, status:'available', purchaseDate:'2021-06-30', purchasePrice:1350000 },
  ], { returning: true });

  // Drivers
  const drivers = await Driver.bulkCreate([
    { name:'Ramesh Patil', phone:'9876543210', licenseNumber:'MH1220210012345', licenseExpiry:'2026-08-15', address:'12, Shivaji Nagar, Pune', status:'available', standardRate:200, overtimeRate:250 },
    { name:'Suresh Kumar', phone:'9823456781', licenseNumber:'MH0120190054321', licenseExpiry:'2025-12-30', address:'45, Andheri West, Mumbai', status:'available', standardRate:200, overtimeRate:250 },
    { name:'Anil Sharma', phone:'9712345678', licenseNumber:'DL0120200078901', licenseExpiry:'2027-03-22', address:'78, Lajpat Nagar, Delhi', status:'available', standardRate:220, overtimeRate:270 },
    { name:'Vijay Nair', phone:'9654321098', licenseNumber:'MH1420180023456', licenseExpiry:'2024-11-10', address:'33, Thane West, Thane', status:'off-duty', standardRate:180, overtimeRate:220 },
  ], { returning: true });

  // Clients
  const clients = await Client.bulkCreate([
    { name:'Priya Mehta', phone:'9011223344', email:'priya.mehta@gmail.com', company:'TechSoft Pvt Ltd', gstNumber:'27AAPFU0939F1ZV', address:'Baner, Pune' },
    { name:'Rahul Joshi', phone:'9822334455', email:'rahul.j@outlook.com', company:'', address:'Viman Nagar, Pune' },
    { name:'Sneha Kapoor', phone:'9533445566', email:'sneha@kapoorenterprise.com', company:'Kapoor Enterprise', gstNumber:'27BBBCS1234A1Z5', address:'Koregaon Park, Pune' },
    { name:'Manoj Verma', phone:'9412345678', email:'manoj.verma@business.in', company:'Verma Logistics', address:'Hadapsar, Pune' },
  ], { returning: true });

  // Bookings (create with some offsets)
  const now = new Date();
  const m1 = new Date(now); m1.setMonth(m1.getMonth()-3);
  const m2 = new Date(now); m2.setMonth(m2.getMonth()-2);
  const m3 = new Date(now); m3.setMonth(m3.getMonth()-1);
  const bookings = await Booking.bulkCreate([
    { clientId: clients[0].id, vehicleId: vehicles[0].id, driverId: drivers[0].id, pickupLocation:'Pune Airport', dropLocation:'Mumbai Airport', startDate: m1.toISOString(), endDate: new Date(m1.getTime()+24*3600*1000).toISOString(), fare:4500, advanceAmount:1000, status:'completed' },
    { clientId: clients[1].id, vehicleId: vehicles[1].id, driverId: drivers[1].id, pickupLocation:'Koregaon Park', dropLocation:'Shirdi', startDate: m2.toISOString(), fare:3200, status:'completed' },
    { clientId: clients[2].id, vehicleId: vehicles[2].id, driverId: drivers[2].id, pickupLocation:'Viman Nagar', dropLocation:'Mahabaleshwar', startDate: m3.toISOString(), fare:5000, status:'confirmed' },
    { clientId: clients[3].id, vehicleId: vehicles[4].id, driverId: drivers[0].id, pickupLocation:'Hadapsar', dropLocation:'Nashik', startDate: new Date(now.getTime()-14*24*3600*1000).toISOString(), fare:3800, status:'ongoing' },
    { clientId: clients[0].id, vehicleId: vehicles[3].id, driverId: drivers[1].id, pickupLocation:'Pune Station', dropLocation:'Kolhapur', startDate: new Date(now.getTime()+7*24*3600*1000).toISOString(), fare:4200, status:'confirmed' },
    { clientId: clients[1].id, vehicleId: vehicles[1].id, pickupLocation:'Camp', dropLocation:'Lonavala', startDate: new Date(now.getTime()-30*24*3600*1000).toISOString(), fare:1800, status:'cancelled' },
  ], { returning: true });

  // Trips
  const trips = await Trip.bulkCreate([
    { bookingId: bookings[0].id, vehicleId: vehicles[0].id, driverId: drivers[0].id, startOdometer:45230, endOdometer:45790, startDate: bookings[0].startDate, endDate: bookings[0].endDate, status:'completed', totalKm:560 },
    { bookingId: bookings[1].id, vehicleId: vehicles[1].id, driverId: drivers[1].id, startOdometer:32100, endOdometer:32480, startDate: bookings[1].startDate, endDate: new Date(new Date(bookings[1].startDate).getTime()+6*3600*1000).toISOString(), status:'completed', totalKm:380 },
    { bookingId: bookings[3].id, vehicleId: vehicles[4].id, driverId: drivers[0].id, startOdometer:12400, startDate: bookings[3].startDate, status:'ongoing' },
  ]);

  // Expenses
  await Expense.bulkCreate([
    { vehicleId: vehicles[0].id, category:'fuel', amount:3500, date: new Date(now.getFullYear(), now.getMonth()-1, 5), description:'Diesel refill - Mumbai trip' },
    { vehicleId: vehicles[0].id, category:'maintenance', amount:8500, date: new Date(now.getFullYear(), now.getMonth()-2, 12), description:'Engine service + oil change' },
    { vehicleId: vehicles[1].id, category:'fuel', amount:1200, date: new Date(now.getFullYear(), now.getMonth(), -21), description:'CNG refill' },
    { vehicleId: vehicles[2].id, category:'maintenance', amount:4200, date: new Date(now.getFullYear(), now.getMonth(), -14), description:'Battery health check + tyre rotation' },
    { vehicleId: vehicles[3].id, category:'insurance', amount:18500, date: new Date(now.getFullYear(), now.getMonth()-6, 5), description:'Annual insurance renewal' },
    { vehicleId: vehicles[4].id, category:'toll', amount:650, date: new Date(now.getFullYear(), now.getMonth(), -14), description:'Mumbai-Pune expressway tolls' },
    { vehicleId: vehicles[0].id, category:'parking', amount:400, date: new Date(now.getFullYear(), now.getMonth(), -7), description:'Airport parking - 2 days' },
    { vehicleId: vehicles[1].id, category:'other', amount:2200, date: new Date(), description:'AC repair and regas' },
  ]);

  // EMI Payments (create a few sample records)
  const nextMonth = new Date(now); nextMonth.setMonth(nextMonth.getMonth()+1);
  const todayPlus5 = new Date(now); todayPlus5.setDate(todayPlus5.getDate()+5);
  await EMIPayment.bulkCreate([
    { vehicleId: vehicles[0].id, installmentNumber:1, amount:28500, dueDate: nextMonth.toISOString().split('T')[0], status:'pending' },
    { vehicleId: vehicles[2].id, installmentNumber:1, amount:22000, dueDate: todayPlus5.toISOString().split('T')[0], status:'pending' },
    { vehicleId: vehicles[0].id, installmentNumber:2, amount:28500, dueDate: new Date(now.getFullYear(), now.getMonth()-1, 5).toISOString().split('T')[0], paidDate: new Date(now.getFullYear(), now.getMonth()-1, 7).toISOString().split('T')[0], status:'paid' },
    { vehicleId: vehicles[4].id, installmentNumber:1, amount:31000, dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate()-1).toISOString().split('T')[0], status:'overdue' },
  ]);

  console.log('Seed complete');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
