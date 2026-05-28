import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, IconButton, Tooltip, TextField, FormControlLabel, Switch, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ExpenseForm from '../components/forms/ExpenseForm';
import { expenseService } from '../services/expenseService';
import { vehicleService } from '../services/vehicleService';
import { tripService } from '../services/tripService';
import { formatCurrency, formatDate } from '../utils/formatters';

const categoryIcons = {
  fuel: '⛽',
  maintenance: '🔧',
  insurance: '📋',
  toll: '🛣️',
  parking: '🅿️',
  other: '📌',
};

const Expenses = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [vehicles, setVehicles] = useState({});
  const [trips, setTrips] = useState({});

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [e, v, t] = await Promise.all([
        expenseService.getAll(),
        vehicleService.getAll(),
        tripService.getAll(),
      ]);
      setRows(e.data.data || []);
      const vehicleMap = {};
      (v.data.data || []).forEach(x => (vehicleMap[x.id] = x));
      setVehicles(vehicleMap);
      const tripMap = {};
      (t.data.data || []).forEach(x => (tripMap[x.id] = x));
      setTrips(tripMap);
    } catch (err) {
      setError('Failed to load expenses. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [allTime, setAllTime] = useState(false);
  const [vehicleFilterId, setVehicleFilterId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const filtered = useMemo(() => {
    return rows.filter(e => {
      const d = new Date(e.date);
      const matchMonth = allTime || (d.getMonth() === selectedMonth && d.getFullYear() === selectedYear);
      const matchVehicle = !vehicleFilterId || String(e.vehicleId) === String(vehicleFilterId);
      const matchCategory = !categoryFilter || e.category === categoryFilter;
      return matchMonth && matchVehicle && matchCategory;
    });
  }, [rows, selectedMonth, selectedYear, vehicleFilterId, categoryFilter, allTime]);

  const cols = [
    { key: 'date', label: 'Date', render: v => formatDate(v) },
    { key: 'vehicleId', label: 'Vehicle', render: v => vehicles[v]?.registrationNumber || '—' },
    {
      key: 'category',
      label: 'Category',
      render: v => `${categoryIcons[v] || '📌'} ${v?.charAt(0).toUpperCase() + v?.slice(1)}`,
    },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount (₹)', render: v => formatCurrency(v), align: 'right' },
    { key: 'tripId', label: 'Trip', render: v => (v ? `#${v}` : '—') },
    {
      key: 'receiptUrl',
      label: 'Receipt',
      render: v => (
        v ? (
          <Tooltip title="View receipt">
            <IconButton
              size="small"
              onClick={() => window.open(v, '_blank')}
              sx={{ color: 'var(--vc2-navy)' }}
            >
              <DownloadIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          '—'
        )
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => handleEdit(row)}>
            Edit
          </Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  const handleAdd = () => {
    setEditItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await expenseService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert('Failed to delete expense');
      console.error(err);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editItem) {
        await expenseService.update(editItem.id, formData);
      } else {
        await expenseService.create(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Failed to save expense');
      console.error(err);
    }
  };

  if (busy) return <LoadingSpinner msg="Loading expenses..." />;

  const totalExpenses = rows.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap:2 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            EXPENSES ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">Total: {formatCurrency(totalExpenses)}</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={handleAdd}
        >
          ADD EXPENSE
        </Button>
      </Box>
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display:'flex', gap:2, alignItems:'center', mb:2 }}>
        <TextField type="month" label="Month" value={`${selectedYear}-${String(selectedMonth+1).padStart(2,'0')}`} onChange={(e)=>{ const [y,m]=e.target.value.split('-'); setSelectedYear(+y); setSelectedMonth(+m-1); }} sx={{ width:220 }} InputLabelProps={{ shrink:true }} />
        <FormControlLabel control={<Switch checked={allTime} onChange={(_,v)=>setAllTime(v)} />} label="All time" />
        <TextField select label="Vehicle" value={vehicleFilterId} onChange={e=>setVehicleFilterId(e.target.value)} sx={{ width:220 }}>
          <MenuItem value="">All Vehicles</MenuItem>
          {Object.values(vehicles).map(v=> <MenuItem key={v.id} value={v.id}>{v.registrationNumber}</MenuItem>)}
        </TextField>
        <TextField select label="Category" value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} sx={{ width:220 }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="fuel">Fuel</MenuItem>
          <MenuItem value="maintenance">Maintenance</MenuItem>
          <MenuItem value="insurance">Insurance</MenuItem>
          <MenuItem value="toll">Toll</MenuItem>
          <MenuItem value="parking">Parking</MenuItem>
          <MenuItem value="other">Other</MenuItem>
        </TextField>
      </Box>

      <DataTable columns={cols} rows={filtered} emptyMessage="No expenses found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Expense' : 'Add Expense'}
        </DialogTitle>
        <DialogContent>
          <ExpenseForm
            initialData={editItem}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete this expense (${formatCurrency(confirmDelete?.amount)})?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};
export default Expenses;
