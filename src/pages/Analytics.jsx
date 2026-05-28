import { useEffect, useState, useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import MetricCard from '../components/common/MetricCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { bookingService } from '../services/bookingService';
import { expenseService } from '../services/expenseService';
import { vehicleService } from '../services/vehicleService';
import { emiService } from '../services/emiService';
import { formatCurrency } from '../utils/formatters';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [emis, setEmis] = useState([]);

  useEffect(() => {
    setLoading(true);
    Promise.all([bookingService.getAll(), expenseService.getAll(), vehicleService.getAll(), emiService.getAll()])
      .then(([b,e,v,emi]) => {
        setBookings(b.data.data || []);
        setExpenses(e.data.data || []);
        setVehicles(v.data.data || []);
        setEmis(emi.data.data || []);
      }).finally(()=>setLoading(false));
  }, []);

  const totalRevenue = useMemo(() => bookings.filter(b=>b.status==='completed').reduce((s,b)=>s + (parseFloat(b.fare)||0),0), [bookings]);
  const totalExpenses = useMemo(() => expenses.reduce((s,e)=>s + (parseFloat(e.amount)||0),0), [expenses]);
  const netProfit = totalRevenue - totalExpenses;

  if (loading) return <LoadingSpinner msg="Loading analytics..." />;

  return (
    <Box sx={{ p:2 }}>
      <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:22, mb:1 }}>Analytics — Profit</Typography>
      <Box sx={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:2, mb:3 }}>
        <MetricCard title="Total Revenue" value={formatCurrency(totalRevenue)} />
        <MetricCard title="Total Expenses" value={formatCurrency(totalExpenses)} />
        <MetricCard title="Net Profit" value={formatCurrency(netProfit)} />
        <MetricCard title="Profit Margin" value={`${(totalRevenue?((netProfit/totalRevenue)*100):0).toFixed(1)}%`} />
      </Box>
      <Box>
        <Typography sx={{ fontWeight:700, mb:1 }}>Per-Vehicle Earnings (sample)</Typography>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead style={{ textAlign:'left' }}>
            <tr><th>Reg</th><th>Revenue</th><th>Expenses</th><th>EMI</th><th>Net</th></tr>
          </thead>
          <tbody>
            {vehicles.map(v=>{
              const vehicleRevenue = bookings.filter(b=>b.vehicleId===v.id && b.status==='completed').reduce((s,b)=>s+(parseFloat(b.fare)||0),0);
              const vehicleExpenses = expenses.filter(ex=>ex.vehicleId===v.id).reduce((s,ex)=>s+(parseFloat(ex.amount)||0),0);
              const vehicleEmi = emis.filter(em=>em.vehicleId===v.id).reduce((s,em)=>s+(parseFloat(em.amount)||0),0);
              const net = vehicleRevenue - vehicleExpenses - vehicleEmi;
              return (<tr key={v.id}><td>{v.registrationNumber}</td><td>{formatCurrency(vehicleRevenue)}</td><td>{formatCurrency(vehicleExpenses)}</td><td>{formatCurrency(vehicleEmi)}</td><td style={{ color: net>=0 ? 'green':'red' }}>{formatCurrency(net)}</td></tr>);
            })}
          </tbody>
        </table>
      </Box>
    </Box>
  );
};
export default Analytics;
