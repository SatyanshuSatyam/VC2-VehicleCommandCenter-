const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const [s] = await sequelize.query(`
      SELECT
        (SELECT COALESCE(SUM(earnings),0) FROM trips WHERE status='completed')            AS "totalIncome",
        (SELECT COALESCE(SUM(amount),0) FROM expenses)                                    AS "totalExpenses",
        (SELECT COALESCE(SUM(amount),0) FROM emi_payments WHERE status='paid')            AS "paidEMI",
        (SELECT COALESCE(SUM(amount),0) FROM emi_payments WHERE status<>'paid')           AS "pendingEMI",
        (SELECT COUNT(*) FROM vehicles WHERE status='available')                          AS "availableVehicles",
        (SELECT COUNT(*) FROM vehicles WHERE status='rented')                             AS "rentedVehicles",
        (SELECT COUNT(*) FROM drivers  WHERE status='available')                          AS "availableDrivers",
        (SELECT COUNT(*) FROM trips    WHERE status='ongoing')                            AS "ongoingTrips",
        (SELECT COUNT(*) FROM bookings WHERE status='active')                             AS "activeBookings"
    `, { type: QueryTypes.SELECT });

    s.netProfit = +(parseFloat(s.totalIncome) - parseFloat(s.totalExpenses) - parseFloat(s.paidEMI)).toFixed(2);
    s.profitMargin = parseFloat(s.totalIncome) > 0
      ? +((s.netProfit / parseFloat(s.totalIncome)) * 100).toFixed(2)
      : 0;
    res.json({ success: true, data: s });
  } catch (e) { next(e); }
};

exports.getMonthlyReport = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();

    const tripRows = await sequelize.query(`
      SELECT EXTRACT(MONTH FROM "startDateTime")::int AS month,
             COALESCE(SUM(earnings),0)                 AS income,
             COALESCE(SUM("driverCost"),0)              AS driver_cost,
             COUNT(*)                                   AS trip_count
      FROM trips
      WHERE EXTRACT(YEAR FROM "startDateTime") = :year AND status='completed'
      GROUP BY month ORDER BY month
    `, { replacements: { year }, type: QueryTypes.SELECT });

    const expenseRows = await sequelize.query(`
      SELECT EXTRACT(MONTH FROM date)::int AS month,
             COALESCE(SUM(amount),0)        AS expenses
      FROM expenses
      WHERE EXTRACT(YEAR FROM date) = :year
      GROUP BY month ORDER BY month
    `, { replacements: { year }, type: QueryTypes.SELECT });

    const emiRows = await sequelize.query(`
      SELECT EXTRACT(MONTH FROM "paidDate")::int AS month,
             COALESCE(SUM(amount),0)             AS emi_paid
      FROM emi_payments
      WHERE status='paid' AND EXTRACT(YEAR FROM "paidDate") = :year
      GROUP BY month ORDER BY month
    `, { replacements: { year }, type: QueryTypes.SELECT });

    const byMonth = new Map();
    const ensure = (month) => {
      const key = Number(month);
      if (!byMonth.has(key)) {
        byMonth.set(key, { month: key, income: 0, expenses: 0, driver_cost: 0, emi_paid: 0, trip_count: 0 });
      }
      return byMonth.get(key);
    };

    tripRows.forEach((r) => {
      const row = ensure(r.month);
      row.income = parseFloat(r.income);
      row.driver_cost = parseFloat(r.driver_cost);
      row.trip_count = Number(r.trip_count);
    });
    expenseRows.forEach((r) => {
      ensure(r.month).expenses = parseFloat(r.expenses);
    });
    emiRows.forEach((r) => {
      ensure(r.month).emi_paid = parseFloat(r.emi_paid);
    });

    const data = [...byMonth.values()]
      .sort((a, b) => a.month - b.month)
      .map((r) => ({
        ...r,
        netProfit: +(r.income - r.expenses - r.emi_paid).toFixed(2),
      }));

    res.json({ success: true, data });
  } catch (e) { next(e); }
};

exports.getBreakEvenAnalysis = async (req, res, next) => {
  try {
    // Aggregate each one-to-many relation separately to avoid row multiplication.
    const rows = await sequelize.query(`
      WITH earn_agg AS (
        SELECT b."vehicleId" AS vehicle_id, SUM(t.earnings) AS total_earnings
        FROM trips t
        JOIN bookings b ON b.id = t."bookingId"
        WHERE t.status = 'completed'
        GROUP BY b."vehicleId"
      ),
      exp_agg AS (
        SELECT "vehicleId" AS vehicle_id, SUM(amount) AS total_expenses
        FROM expenses
        GROUP BY "vehicleId"
      ),
      emi_agg AS (
        SELECT "vehicleId" AS vehicle_id,
               SUM(CASE WHEN status='paid' THEN amount ELSE 0 END) AS emi_paid
        FROM emi_payments
        GROUP BY "vehicleId"
      )
      SELECT v.id, v.model, v."registrationNumber", v."purchasePrice",
        COALESCE(ea.total_earnings,0) AS "totalEarnings",
        COALESCE(xa.total_expenses,0) AS "totalExpenses",
        COALESCE(ma.emi_paid,0)       AS "emiPaid",
        v."purchasePrice"
          - (COALESCE(ea.total_earnings,0) - COALESCE(xa.total_expenses,0) - COALESCE(ma.emi_paid,0))
          AS "breakEvenRemaining"
      FROM vehicles v
      LEFT JOIN earn_agg ea ON ea.vehicle_id = v.id
      LEFT JOIN exp_agg  xa ON xa.vehicle_id = v.id
      LEFT JOIN emi_agg  ma ON ma.vehicle_id = v.id
      ORDER BY "breakEvenRemaining" ASC
    `, { type: QueryTypes.SELECT });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};

exports.getVehicleDailyLog = async (req, res, next) => {
  try {
    const { vehicleId, month, year } = req.query;
    const rows = await sequelize.query(`
      SELECT t.id, t."tripNumber",
             t."startDateTime", t."endDateTime",
             t."durationHours", t."overtimeHours",
             t."journeyFrom", t."journeyTo",
             t."startOdometer", t."endOdometer", t."distanceKm",
             d.name AS "driverName",
             t.earnings, t."driverCost", t.status
      FROM trips t
      LEFT JOIN bookings b ON b.id = t."bookingId"
      LEFT JOIN drivers  d ON d.id = t."driverId"
      WHERE b."vehicleId" = :vehicleId
        AND EXTRACT(MONTH FROM t."startDateTime") = :month
        AND EXTRACT(YEAR  FROM t."startDateTime") = :year
      ORDER BY t."startDateTime"
    `, {
      replacements: { vehicleId, month: month || new Date().getMonth() + 1, year: year || new Date().getFullYear() },
      type: QueryTypes.SELECT,
    });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};
