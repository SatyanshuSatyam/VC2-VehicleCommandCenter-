const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const [s] = await sequelize.query(`
      SELECT
        (SELECT COALESCE(SUM(earnings),0) FROM trips WHERE status='completed')            AS "totalIncome",
        (SELECT COALESCE(SUM(amount),0) FROM expenses)                                    AS "totalExpenses",
        (SELECT COALESCE(SUM(amount),0) FROM emi_payments WHERE status='pending')         AS "pendingEMI",
        (SELECT COUNT(*) FROM vehicles WHERE status='available')                          AS "availableVehicles",
        (SELECT COUNT(*) FROM vehicles WHERE status='rented')                             AS "rentedVehicles",
        (SELECT COUNT(*) FROM drivers  WHERE status='available')                          AS "availableDrivers",
        (SELECT COUNT(*) FROM trips    WHERE status='ongoing')                            AS "ongoingTrips"
    `, { type: QueryTypes.SELECT });
    s.netProfit = parseFloat(s.totalIncome) - parseFloat(s.totalExpenses);
    res.json({ success: true, data: s });
  } catch (e) { next(e); }
};

exports.getMonthlyReport = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const rows = await sequelize.query(`
      SELECT EXTRACT(MONTH FROM "startDateTime") AS month,
             COALESCE(SUM(earnings),0)           AS income,
             COALESCE(SUM("driverCost"),0)        AS driver_cost,
             COUNT(*)                             AS trip_count
      FROM trips
      WHERE EXTRACT(YEAR FROM "startDateTime") = :year AND status='completed'
      GROUP BY month ORDER BY month
    `, { replacements: { year }, type: QueryTypes.SELECT });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};

exports.getBreakEvenAnalysis = async (req, res, next) => {
  try {
    const rows = await sequelize.query(`
      SELECT v.id, v.model, v."registrationNumber", v."purchasePrice",
        COALESCE(SUM(t.earnings),0)  AS "totalEarnings",
        COALESCE(SUM(e.amount),0)    AS "totalExpenses",
        COALESCE(SUM(CASE WHEN ep.status='paid' THEN ep.amount ELSE 0 END),0) AS "emiPaid",
        v."purchasePrice" - COALESCE(SUM(t.earnings),0) + COALESCE(SUM(e.amount),0) AS "breakEvenRemaining"
      FROM vehicles v
      LEFT JOIN bookings b ON b."vehicleId"=v.id
      LEFT JOIN trips t    ON t."bookingId"=b.id AND t.status='completed'
      LEFT JOIN expenses e ON e."vehicleId"=v.id
      LEFT JOIN emi_payments ep ON ep."vehicleId"=v.id
      GROUP BY v.id ORDER BY "breakEvenRemaining" ASC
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
      replacements: { vehicleId, month: month||new Date().getMonth()+1, year: year||new Date().getFullYear() },
      type: QueryTypes.SELECT,
    });
    res.json({ success: true, data: rows });
  } catch (e) { next(e); }
};
