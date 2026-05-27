import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable     from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { vehicleService } from '../services/vehicleService';
import { formatCurrency, formatKm } from '../utils/formatters';

const SC = { available:'success', rented:'warning', maintenance:'error' };

const Vehicles = () => {
  const [rows, setRows]   = useState([]);
  const [busy, setBusy]   = useState(true);
  useEffect(() => { vehicleService.getAll().then(r=>setRows(r.data.data)).finally(()=>setBusy(false)); }, []);

  const cols = [
    { key:'registrationNumber', label:'Reg. No.',  render:v=><strong>{v}</strong> },
    { key:'model',              label:'Model' },
    { key:'year',               label:'Year' },
    { key:'fuelType',           label:'Fuel',      render:v=>v?.toUpperCase() },
    { key:'seatingCapacity',    label:'Seats',     align:'center' },
    { key:'currentOdometer',    label:'Odometer',  render:v=>formatKm(v), align:'right' },
    { key:'status',             label:'Status',    render:v=><Chip label={v} color={SC[v]||'default'} size="small" /> },
    { key:'hasEmi',             label:'EMI',       render:v=><Chip label={v?'YES':'NO'} color={v?'warning':'default'} size="small" variant="outlined" /> },
  ];

  if (busy) return <LoadingSpinner msg="Loading vehicles..." />;
  return (
    <Box>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:3 }}>
        <Box>
          <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:24, color:'var(--vc2-navy)' }}>VEHICLES ({rows.length})</Typography>
          <Typography variant="caption" color="text.secondary">All 7 registered fleet vehicles</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon/>} sx={{ bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:600, letterSpacing:1 }}>
          ADD VEHICLE
        </Button>
      </Box>
      <DataTable columns={cols} rows={rows} emptyMessage="No vehicles found." />
    </Box>
  );
};
export default Vehicles;
