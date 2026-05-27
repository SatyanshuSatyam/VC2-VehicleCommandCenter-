const { getDaysBetween, getHoursBetween } = require('./dateHelpers');

const calculateTripEarnings = (booking, trip) => {
  switch (booking.rentalType) {
    case 'monthly': {
      const days = getDaysBetween(trip.startDateTime, trip.endDateTime);
      return +((days / 30) * +booking.rate).toFixed(2);
    }
    case 'daily': {
      const days = getDaysBetween(trip.startDateTime, trip.endDateTime) || 1;
      return +(days * +booking.rate).toFixed(2);
    }
    case 'per-km':
      return +(+trip.distanceKm * +booking.rate).toFixed(2);
    default: return 0;
  }
};

const calculateDriverCost = (trip, driver) => {
  const totalHours = getHoursBetween(trip.startDateTime, trip.endDateTime);
  const limit = driver.standardHours || 12;
  let overtimeHours = totalHours > limit ? totalHours - limit : 0;
  const endHour = new Date(trip.endDateTime).getHours();
  if (endHour >= 22 && overtimeHours === 0) overtimeHours = 1;
  const standardHours = totalHours - overtimeHours;
  const driverCost = +(standardHours * +driver.standardRate + overtimeHours * +driver.overtimeRate).toFixed(2);
  return { driverCost, overtimeHours: +overtimeHours.toFixed(2) };
};

// EMI = [P × R × (1+R)^N] / [(1+R)^N - 1]
const calculateEMI = (loanAmount, annualRate, months) => {
  const P = +loanAmount, N = +months;
  const R = +annualRate / 12 / 100;
  if (R === 0) return +(P / N).toFixed(2);
  return +(P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1)).toFixed(2);
};

const calculateVehicleProfitability = (income, expenses, emiPaid) => {
  const net = income - expenses - emiPaid;
  return { netProfit: +net.toFixed(2), profitMargin: income > 0 ? +((net / income) * 100).toFixed(2) : 0 };
};

module.exports = { calculateTripEarnings, calculateDriverCost, calculateEMI, calculateVehicleProfitability };
