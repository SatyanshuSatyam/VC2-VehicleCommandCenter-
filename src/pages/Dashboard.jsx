import { useState, useEffect } from 'react';
import { Grid, Typography, Box, Divider } from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import TrendingUpIcon    from '@mui/icons-material/TrendingUp';
import TrendingDownIcon  from '@mui/icons-material/TrendingDown';
import PersonIcon        from '@mui/icons-material/Person';
import RouteIcon         from '@mui/icons-material/Route';
import MetricCard        from '../components/common/MetricCard';
import LoadingSpinner    from '../components/common/LoadingSpinner';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import BreakEvenChart    from '../components/charts/BreakEvenChart';
import { analyticsService } from '../services/analyticsService';
import { formatCurrency } from '../utils/formatters';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [breakEven, setBreakEven] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsService.getDashboard(),
      analyticsService.getMonthly(new Date().getFullYear()),
      analyticsService.getBreakEven(),
    ]).then(([s,m,b]) => {
      setSummary(s.data.data); setMonthly(m.data.data); setBreakEven(b.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner msg="Initialising command center..." />;

  const profit = summary?.netProfit ?? 0;

  return (
    <Box>
      <Box sx={{ mb:3 }}>
        <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:26, color:'var(--vc2-navy)', letterSpacing:1 }}>
          COMMAND DASHBOARD
        </Typography>
        <Typography variant="body2" color="text.secondary">Live fleet overview — all figures in INR</Typography>
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Total Revenue"      value={formatCurrency(summary?.totalIncome)}   icon={<TrendingUpIcon  fontSize="inherit"/>} accent /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Total Expenses"     value={formatCurrency(summary?.totalExpenses)} icon={<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Net Profit"         value={formatCurrency(profit)}                 icon={profit>=0?<TrendingUpIcon fontSize="inherit"/>:<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Pending EMI"        value={formatCurrency(summary?.pendingEMI)}    icon={<TrendingDownIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Available Vehicles" value={summary?.availableVehicles??0}          icon={<DirectionsCarIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="On Rent"            value={summary?.rentedVehicles??0}             icon={<DirectionsCarIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Available Drivers"  value={summary?.availableDrivers??0}           icon={<PersonIcon fontSize="inherit"/>} /></Grid>
        <Grid item xs={12} sm={6} md={3}><MetricCard title="Active Trips"       value={summary?.ongoingTrips??0}               icon={<RouteIcon fontSize="inherit"/>} /></Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}><IncomeExpenseChart data={monthly} /></Grid>
        <Grid item xs={12} md={5}><BreakEvenChart     data={breakEven} /></Grid>
      </Grid>
    </Box>
  );
};
export default Dashboard;
