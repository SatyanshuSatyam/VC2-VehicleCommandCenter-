import { useState, useEffect, useMemo } from 'react';
import { Typography, Box } from '@mui/material';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import TrendingUpIcon    from '@mui/icons-material/TrendingUp';
import TrendingDownIcon  from '@mui/icons-material/TrendingDown';
import PersonIcon        from '@mui/icons-material/Person';
import RouteIcon         from '@mui/icons-material/Route';
import MetricCard        from '../components/common/MetricCard';
import LoadingSpinner    from '../components/common/LoadingSpinner';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import BreakEvenChart    from '../components/charts/BreakEvenChart';
import { bookingService } from '../services/bookingService';
import { tripService } from '../services/tripService';
import { expenseService } from '../services/expenseService';
import { vehicleService } from '../services/vehicleService';
import { emiService } from '../services/emiService';
import { formatCurrency } from '../utils/formatters';

const KPICard = MetricCard;

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [emis, setEmis] = useState([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      bookingService.getAll(),
      tripService.getAll(),
      expenseService.getAll(),
      vehicleService.getAll(),
      emiService.getAll(),
    ]).then(([b,t,e,v,emi]) => {
      setBookings(b.data.data || []);
      setTrips(t.data.data || []);
      setExpenses(e.data.data || []);
      setVehicles(v.data.data || []);
      setEmis(emi.data.data || []);
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const totalRevenue = useMemo(() => bookings.filter(b=>b.status==='completed').reduce((s,b)=>s + (parseFloat(b.fare)||0),0), [bookings]);
  const totalExpenses = useMemo(() => expenses.reduce((s,x)=>s + (parseFloat(x.amount)||0),0), [expenses]);
  const netProfit = totalRevenue - totalExpenses;
  const activeVehicles = vehicles.filter(v=>v.status==='available').length;

  const recentBookings = bookings.sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt)).slice(0,5);
  const recentTrips = trips.sort((a,b)=> new Date(b.startDate) - new Date(a.startDate)).slice(0,5);

  if (loading) return <LoadingSpinner msg="Loading dashboard data..." />;

  return (
    <Box style={{ display:'grid', gridTemplateColumns:'1fr', gap:'1.5rem', padding:'1.5rem', width:'100%', boxSizing:'border-box' }}>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:'1rem' }}>
        <KPICard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<TrendingUpIcon fontSize="inherit" />} color="green" />
        <KPICard title="Total Expenses" value={formatCurrency(totalExpenses)} icon={<TrendingDownIcon fontSize="inherit" />} color="red" />
        <KPICard title="Net Profit" value={formatCurrency(netProfit)} icon={netProfit>=0 ? <TrendingUpIcon /> : <TrendingDownIcon />} color="blue" />
        <KPICard title="Active Vehicles" value={activeVehicles} icon={<DirectionsCarIcon />} color="amber" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:'1rem' }}>
        <IncomeExpenseChart data={[]} />
        <BreakEvenChart data={[]} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1rem' }}>
        <div style={{ border:'1px solid var(--vc2-border)', borderRadius:8, padding:12 }}>
          <Typography sx={{ fontWeight:700, mb:1 }}>Recent Bookings</Typography>
          <ul>
            {recentBookings.map(b=> <li key={b.id}>{b.pickupLocation} → {b.dropLocation} — {b.status} — {formatCurrency(b.fare)}</li>)}
          </ul>
        </div>
        <div style={{ border:'1px solid var(--vc2-border)', borderRadius:8, padding:12 }}>
          <Typography sx={{ fontWeight:700, mb:1 }}>Recent Trips</Typography>
          <ul>
            {recentTrips.map(t=> <li key={t.id}>Trip #{t.id} — {t.totalKm||0} km — {t.status}</li>)}
          </ul>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:'1rem' }}>
        <div style={{ border:'1px solid var(--vc2-border)', borderRadius:8, padding:12 }}>
          <Typography sx={{ fontWeight:700 }}>Upcoming EMI Payments</Typography>
          <ul>{emis.slice(0,5).map(e=> <li key={e.id}>{e.lenderName} — {formatCurrency(e.amount)} — Due: {e.dueDate}</li>)}</ul>
        </div>
        <div style={{ border:'1px solid var(--vc2-border)', borderRadius:8, padding:12 }}>
          <Typography sx={{ fontWeight:700 }}>Top Earning Vehicles</Typography>
          <ul>{/* placeholder */ vehicles.slice(0,5).map(v=> <li key={v.id}>{v.registrationNumber}</li>)}</ul>
        </div>
        <div style={{ border:'1px solid var(--vc2-border)', borderRadius:8, padding:12 }}>
          <Typography sx={{ fontWeight:700 }}>Expense Breakdown</Typography>
          <ul>{/* placeholder */['fuel','maintenance','insurance'].map(c=> <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
    </Box>
  );
};
export default Dashboard;
