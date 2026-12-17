import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, Chip, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import RouteIcon from '@mui/icons-material/Route';
import MetricCard from '../components/common/MetricCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import BreakEvenChart from '../components/charts/BreakEvenChart';
import { analyticsService } from '../services/analyticsService';
import { bookingService } from '../services/bookingService';
import { tripService } from '../services/tripService';
import { emiService } from '../services/emiService';
import { expenseService } from '../services/expenseService';
import { vehicleService } from '../services/vehicleService';
import { serviceReminderService } from '../services/serviceReminderService';
import { formatCurrency, formatDate, formatKm } from '../utils/formatters';
import { formatDaysLeft } from '../utils/alerts';
import { BOOKING_STATUS_COLORS, EXPENSE_CATEGORY_LABELS } from '../utils/constants';

const currentYear = new Date().getFullYear();

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakEven, setBreakEven] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [emis, setEmis] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [docAlerts, setDocAlerts] = useState([]);
  const [reminderAlerts, setReminderAlerts] = useState([]);

  useEffect(() => {
    Promise.all([
      analyticsService.getDashboard(),
      analyticsService.getMonthly(currentYear),
      analyticsService.getBreakEven(),
      bookingService.getAll(),
      tripService.getAll(),
      emiService.getAll(),
      expenseService.getAll(),
      vehicleService.getDocumentAlerts(),
      serviceReminderService.getAlerts(),
    ])
      .then(([dash, month, be, book, trip, emi, exp, docs, reminders]) => {
        setDashboard(dash.data.data || null);
        setMonthly(month.data.data || []);
        setBreakEven(be.data.data || []);
        setBookings(book.data.data || []);
        setTrips(trip.data.data || []);
        setEmis(emi.data.data || []);
        setExpenses(exp.data.data || []);
        setDocAlerts(docs.data.data || []);
        setReminderAlerts(reminders.data.data || []);
      })
      .catch((err) => {
        console.error(err);
        setError('Could not load dashboard data. Check that the API server is running.');
      })
      .finally(() => setLoading(false));
  }, []);

  const totals = useMemo(() => {
    const revenue = parseFloat(dashboard?.totalIncome) || 0;
    const expensesTotal = parseFloat(dashboard?.totalExpenses) || 0;
    const paidEMI = parseFloat(dashboard?.paidEMI) || 0;
    const net = dashboard?.netProfit !== undefined ? parseFloat(dashboard.netProfit) : revenue - expensesTotal - paidEMI;
    return {
      revenue,
      costs: expensesTotal + paidEMI,
      net,
      availableVehicles: Number(dashboard?.availableVehicles) || 0,
      ongoingTrips: Number(dashboard?.ongoingTrips) || 0,
    };
  }, [dashboard]);

  const recentBookings = useMemo(
    () => [...bookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [bookings]
  );
  const recentTrips = useMemo(
    () => [...trips].sort((a, b) => new Date(b.startDateTime) - new Date(a.startDateTime)).slice(0, 5),
    [trips]
  );
  const upcomingEMI = useMemo(
    () => emis
      .filter((emi) => emi.status !== 'paid')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5),
    [emis]
  );
  const topVehicles = useMemo(
    () => [...breakEven].sort((a, b) => Number(b.totalEarnings) - Number(a.totalEarnings)).slice(0, 5),
    [breakEven]
  );
  const expenseBreakdown = useMemo(() => {
    const grouped = expenses.reduce((acc, row) => {
      const key = row.category || 'other';
      acc[key] = (acc[key] || 0) + (parseFloat(row.amount) || 0);
      return acc;
    }, {});
    return Object.entries(grouped)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);
  }, [expenses]);

  if (loading) return <LoadingSpinner msg="Loading dashboard data..." />;

  const cardStyle = { border: '1px solid var(--vc2-border)', borderRadius: 2, p: 2, bgcolor: 'var(--vc2-surface)' };
  const listStyle = { listStyle: 'none', p: 0, m: 0, display: 'flex', flexDirection: 'column', gap: 1 };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {error && <Typography color="error">{error}</Typography>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 2 }}>
        <MetricCard title="Total Revenue" value={formatCurrency(totals.revenue)} icon={<TrendingUpIcon fontSize="inherit" />} />
        <MetricCard title="Total Costs (expenses + EMI)" value={formatCurrency(totals.costs)} icon={<TrendingDownIcon fontSize="inherit" />} />
        <MetricCard title="Net Profit" value={formatCurrency(totals.net)} icon={totals.net >= 0 ? <TrendingUpIcon /> : <TrendingDownIcon />} />
        <MetricCard title="Fleet Available" value={totals.availableVehicles} subtitle={`${totals.ongoingTrips} trip(s) ongoing`} icon={<DirectionsCarIcon />} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))', gap: 2 }}>
        <Box sx={cardStyle}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography sx={{ fontWeight: 700 }}>Document Expiry Alerts ({docAlerts.length})</Typography>
            <Button size="small" onClick={() => navigate('/vehicles')}>View Vehicles</Button>
          </Box>
          {docAlerts.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No documents expiring in the next 30 days.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {docAlerts.slice(0, 5).map((a) => (
                <Box component="li" key={`${a.vehicleId}-${a.documentType}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{a.registrationNumber} — {a.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDate(a.expiryDate)}</Typography>
                  </Box>
                  <Chip
                    label={formatDaysLeft(a.daysLeft)}
                    color={a.status === 'expired' ? 'error' : 'warning'}
                    size="small"
                  />
                </Box>
              ))}
              {docAlerts.length > 5 && (
                <Typography variant="caption" color="text.secondary">+{docAlerts.length - 5} more on the Vehicles page</Typography>
              )}
            </Box>
          )}
        </Box>

        <Box sx={cardStyle}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography sx={{ fontWeight: 700 }}>Service Reminder Alerts ({reminderAlerts.length})</Typography>
            <Button size="small" onClick={() => navigate('/reminders')}>View Reminders</Button>
          </Box>
          {reminderAlerts.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No service reminders are overdue or due soon.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {reminderAlerts.slice(0, 5).map((r) => (
                <Box component="li" key={r.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {r.vehicle?.registrationNumber || '—'} — {r.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {r.dueDate ? `Due ${formatDate(r.dueDate)}` : ''}
                      {r.dueDate && r.dueOdometer !== null && r.dueOdometer !== undefined ? ' · ' : ''}
                      {r.dueOdometer !== null && r.dueOdometer !== undefined ? `${formatKm(r.dueOdometer)}` : ''}
                    </Typography>
                  </Box>
                  <Chip
                    label={r.reminderStatus === 'overdue' ? 'Overdue' : 'Due soon'}
                    color={r.reminderStatus === 'overdue' ? 'error' : 'warning'}
                    size="small"
                  />
                </Box>
              ))}
              {reminderAlerts.length > 5 && (
                <Typography variant="caption" color="text.secondary">+{reminderAlerts.length - 5} more on the Service Reminders page</Typography>
              )}
            </Box>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 2 }}>
        <IncomeExpenseChart data={monthly} />
        <BreakEvenChart data={breakEven} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 2 }}>
        <Box sx={cardStyle}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Recent Bookings</Typography>
          {recentBookings.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No bookings yet.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {recentBookings.map((b) => (
                <Box component="li" key={b.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{b.bookingNumber} — {b.client?.name || 'Client'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {b.vehicle?.registrationNumber || '—'} · {formatDate(b.startDate)} · {formatCurrency(b.rate)}
                    </Typography>
                  </Box>
                  <Chip label={b.status} color={BOOKING_STATUS_COLORS[b.status] || 'default'} size="small" />
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={cardStyle}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Recent Trips</Typography>
          {recentTrips.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No trips yet.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {recentTrips.map((t) => (
                <Box component="li" key={t.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{t.tripNumber || `#${t.id}`} — {t.journeyFrom || '—'} → {t.journeyTo || '—'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(t.startDateTime)} · {t.distanceKm ? formatKm(t.distanceKm) : '—'} · {formatCurrency(t.earnings)}
                    </Typography>
                  </Box>
                  <Chip label={t.status} color={t.status === 'completed' ? 'success' : 'warning'} size="small" />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 2 }}>
        <Box sx={cardStyle}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Upcoming EMI Payments</Typography>
          {upcomingEMI.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No pending EMI payments.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {upcomingEMI.map((e) => (
                <Box component="li" key={e.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="body2">
                    {e.vehicle?.registrationNumber || '—'} · #{e.installmentNumber}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatCurrency(e.amount)} · {formatDate(e.dueDate)}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={cardStyle}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Top Earning Vehicles</Typography>
          {topVehicles.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No earnings data.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {topVehicles.map((v) => (
                <Box component="li" key={v.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="body2">{v.registrationNumber}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatCurrency(v.totalEarnings)} · net {formatCurrency(Number(v.totalEarnings) - Number(v.totalExpenses) - Number(v.emiPaid))}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>

        <Box sx={cardStyle}>
          <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Expense Breakdown</Typography>
          {expenseBreakdown.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No expenses yet.</Typography>
          ) : (
            <Box component="ul" sx={listStyle}>
              {expenseBreakdown.map((row) => (
                <Box component="li" key={row.category} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="body2">{EXPENSE_CATEGORY_LABELS[row.category] || row.category}</Typography>
                  <Typography variant="body2" color="text.secondary">{formatCurrency(row.amount)}</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
        <RouteIcon fontSize="small" />
        <Typography variant="caption">
          {dashboard?.activeBookings ?? 0} active booking(s) · {dashboard?.availableDrivers ?? 0} driver(s) available · updated from PostgreSQL
        </Typography>
      </Box>
    </Box>
  );
};

export default Dashboard;
