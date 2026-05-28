import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable     from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { vehicleService } from '../services/vehicleService';
import { formatCurrency, formatKm } from '../utils/formatters';
import VehicleForm from '../components/forms/VehicleForm';

import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const SC = { available:'success', rented:'warning', maintenance:'error' };

const Vehicles = () => {
  const [rows, setRows]   = useState([]);
  const [busy, setBusy]   = useState(true);
  const [open, setOpen]   = useState(false);
  const [editItem, setEditItem] = useState(null);

  const fetchData = () => { setBusy(true); vehicleService.getAll().then(r=>setRows(r.data.data||[])).catch(()=>setRows([])).finally(()=>setBusy(false)); };
  useEffect(() => { fetchData(); }, []);

  const cols = [
    { key:'registrationNumber', label:'Reg. No.',  render:v=><strong>{v}</strong> },
    { key:'model',              label:'Model' },
    { key:'year',               label:'Year' },
    { key:'fuelType',           label:'Fuel',      render:v=>v?.toUpperCase() },
    { key:'seatingCapacity',    label:'Seats',     align:'center' },
    { key:'currentOdometer',    label:'Odometer',  render:v=>formatKm(v), align:'right' },
    { key:'status',             label:'Status',    render:v=><Chip label={v} color={SC[v]||'default'} size="small" /> },
    { key:'hasEmi',             label:'EMI',       render:v=><Chip label={v?'YES':'NO'} color={v?'warning':'default'} size="small" variant="outlined" /> },
    { key:'actions', label:'Actions', render:(_,row)=>(
      <Box sx={{ display:'flex', gap:1 }}>
        <Button onClick={()=>{ setEditItem(row); setOpen(true); }} size="small" variant="outlined"><EditIcon fontSize="small"/></Button>
        <Button onClick={async ()=>{ if(!confirm('Delete this vehicle?')) return; try{ await vehicleService.delete(row.id); fetchData(); }catch(e){ alert(e.response?.data?.message||e.message); } }} size="small" color="error" variant="outlined"><DeleteIcon fontSize="small"/></Button>
      </Box>
    ) },
  ];
  if (busy) return <LoadingSpinner msg="Loading vehicles..." />;
  return (
    <Box>
      <Box sx={{ display:'flex', justifyContent:'space-between', alignItems:'center', mb:3 }}>
        <Box>
          <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:24, color:'var(--vc2-navy)' }}>VEHICLES ({rows.length})</Typography>
          <Typography variant="caption" color="text.secondary">All registered fleet vehicles</Typography>
        </Box>
        <Button onClick={()=>{ setEditItem(null); setOpen(true); }} variant="contained" startIcon={<AddIcon/>} sx={{ bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:600, letterSpacing:1 }}>
          ADD VEHICLE
        </Button>
      </Box>
      <DataTable columns={cols} rows={rows} emptyMessage="No vehicles found." />

      <Dialog open={open} onClose={()=>setOpen(false)} fullWidth maxWidth="md">
        <VehicleForm initialData={editItem} onSubmit={async (data)=>{
          try {
            if (editItem) await vehicleService.update(editItem.id, data);
            else await vehicleService.create(data);
            setOpen(false); fetchData();
          } catch(e) { alert(e.response?.data?.message||e.message); }
        }} onCancel={()=>setOpen(false)} />
      </Dialog>
    </Box>
  );
};
export default Vehicles;
