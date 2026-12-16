import { useEffect, useMemo, useState } from 'react';
import { Box, Typography, TextField, MenuItem } from '@mui/material';
import MetricCard from '../components/common/MetricCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import BreakEvenChart from '../components/charts/BreakEvenChart';
import { analyticsService } from '../services/analyticsService';
import { formatCurrency } from '../utils/formatters';

const thisYear = new Date().getFullYear();
const YEARS = [thisYear, thisYear - 1, thisYear - 2, thisYear - 3, thisYear - 4];

const Analytics = () => {
  const [year, setYear] = useState(thisYear);
  const [loading, setLoading] = useState(true);
  const [monthlyLoading, setMonthlyLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakEven, setBreakEven] = useState([]);

  useEffect(() => {
    Promise.all([analyticsService.getDashboard(), analyticsService.getBreakEven()])
      .then(([dash, be]) => {
        setDashboard(dash.data.data || null);
        setBreakEven(be.data.data || []);
      })
      .catch((err) => {
        console.error(err);
        setError('Could not load analytics. Check that the API server is running.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setMonthlyLoading(true);
    analyticsService.getMonthly(year)
      .then((r) => setMonthly(r.data.data || []))
      .catch((err) => {
        console.error(err);
        setError('Could not load the monthly report.');
      })
      .finally(() => setMonthlyLoading(false));
  }, [year]);

  const yearTotals = useMemo(() => {
    const income = monthly.reduce((sum, m) => sum + (Number(m.income) || 0), 0);
    const expenses = monthly.reduce((sum, m) => sum + (Number(m.expenses) || 0), 0);
    const emi = monthly.reduce((sum, m) => sum + (Number(m.emi_paid) || 0), 0);
    const net = income - expenses - emi;
    return {
      income,
      costs: expenses + emi,
      net,
      margin: income > 0 ? (net / income) * 100 : 0,
    };
  }, [monthly]);

  const vehicleRows = useMemo(
    () => breakEven.map((v) => {
      const revenue = Number(v.totalEarnings) || 0;
      const expenses = Number(v.totalExpenses) || 0;
      const emi = Number(v.emiPaid) || 0;
      const net = revenue - expenses - emi;
      return { ...v, revenue, expenses, emi, net, margin: revenue > 0 ? (net / revenue) * 100 : 0 };
    }),
    [breakEven]
  );

  if (loading) return <LoadingSpinner msg="Loading analytics..." />;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            ANALYTICS — PROFIT
          </Typography>
          <Typography variant="caption" color="text.secondary">
            All-time revenue {formatCurrency(dashboard?.totalIncome)} · net {formatCurrency(dashboard?.netProfit)}
          </Typography>
        </Box>
        <TextField select size="small" label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))} sx={{ width: 140 }}>
          {YEARS.map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
        </TextField>
      </Box>

      {error && <Typography color="error">{error}</Typography>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 2 }}>
        <MetricCard title={`Revenue (${year})`} value={formatCurrency(yearTotals.income)} />
        <MetricCard title={`Costs (${year})`} value={formatCurrency(yearTotals.costs)} />
        <MetricCard title={`Net Profit (${year})`} value={formatCurrency(yearTotals.net)} accent={yearTotals.net < 0} />
        <MetricCard title="Profit Margin" value={`${yearTotals.margin.toFixed(1)}%`} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(380px,1fr))', gap: 2 }}>
        <IncomeExpenseChart data={monthlyLoading ? [] : monthly} />
        <BreakEvenChart data={breakEven} />
      </Box>

      <Box>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Per-Vehicle Profitability (all time)</Typography>
        <Box sx={{ overflowX: 'auto', border: '1px solid var(--vc2-border)', borderRadius: 2, bgcolor: 'var(--vc2-surface)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
            <thead>
              <tr style={{ background: 'var(--vc2-navy)', color: '#fff', textAlign: 'left' }}>
                <th style={{ padding: 10, fontSize: 13 }}>Vehicle</th>
                <th style={{ padding: 10, fontSize: 13 }}>Model</th>
                <th style={{ padding: 10, fontSize: 13, textAlign: 'right' }}>Revenue</th>
                <th style={{ padding: 10, fontSize: 13, textAlign: 'right' }}>Expenses</th>
                <th style={{ padding: 10, fontSize: 13, textAlign: 'right' }}>EMI Paid</th>
                <th style={{ padding: 10, fontSize: 13, textAlign: 'right' }}>Net</th>
                <th style={{ padding: 10, fontSize: 13, textAlign: 'right' }}>Margin</th>
              </tr>
            </thead>
            <tbody>
              {vehicleRows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: 24, textAlign: 'center', color: 'var(--vc2-muted)' }}>
                    No vehicle data available.
                  </td>
                </tr>
              ) : vehicleRows.map((v) => (
                <tr key={v.id} style={{ borderTop: '1px solid var(--vc2-border)' }}>
                  <td style={{ padding: 10, fontWeight: 600 }}>{v.registrationNumber}</td>
                  <td style={{ padding: 10 }}>{v.model}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>{formatCurrency(v.revenue)}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>{formatCurrency(v.expenses)}</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>{formatCurrency(v.emi)}</td>
                  <td style={{ padding: 10, textAlign: 'right', color: v.net >= 0 ? '#2d6a4f' : '#d32f2f', fontWeight: 600 }}>
                    {formatCurrency(v.net)}
                  </td>
                  <td style={{ padding: 10, textAlign: 'right', color: v.net >= 0 ? '#2d6a4f' : '#d32f2f' }}>
                    {v.margin.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </Box>
    </Box>
  );
};

export default Analytics;
