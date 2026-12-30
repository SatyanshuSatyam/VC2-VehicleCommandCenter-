import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, IconButton, Tooltip, TextField, FormControlLabel, Switch, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DownloadIcon from '@mui/icons-material/Download';
import toast from 'react-hot-toast';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ExpenseForm from '../components/forms/ExpenseForm';
import { expenseService } from '../services/expenseService';
import { exportService } from '../services/exportService';
import { vehicleService } from '../services/vehicleService';
import { formatCurrency, formatDate, assetUrl } from '../utils/formatters';
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS } from '../utils/constants';

const Expenses = () => {
  const [rows, setRows] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [allTime, setAllTime] = useState(false);
  const [vehicleFilterId, setVehicleFilterId] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [exporting, setExporting] = useState(false);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [e, v] = await Promise.all([expenseService.getAll(), vehicleService.getAll()]);
      const expenses = e.data.data || [];
      setRows(expenses);
      setVehicles(v.data.data || []);

      // If the current month has no data, jump to the most recent month with data.
      const now = new Date();
      const hasCurrentMonth = expenses.some((row) => {
        const d = new Date(row.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      if (!hasCurrentMonth && expenses.length > 0) {
        const latest = new Date(expenses[0].date);
        setSelectedMonth(latest.getMonth());
        setSelectedYear(latest.getFullYear());
      }
    } catch (err) {
      setError('Failed to load expenses. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = useMemo(() => rows.filter((e) => {
    const d = new Date(e.date);
    const matchMonth = allTime || (d.getMonth() === selectedMonth && d.getFullYear() === selectedYear);
    const matchVehicle = !vehicleFilterId || String(e.vehicleId) === String(vehicleFilterId);
    const matchCategory = !categoryFilter || e.category === categoryFilter;
    return matchMonth && matchVehicle && matchCategory;
  }), [rows, selectedMonth, selectedYear, vehicleFilterId, categoryFilter, allTime]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, row) => sum + (parseFloat(row.amount) || 0), 0),
    [filtered]
  );

  const cols = [
    { key: 'date', label: 'Date', render: (v) => formatDate(v) },
    { key: 'vehicle', label: 'Vehicle', render: (_, row) => row.vehicle?.registrationNumber || '—' },
    { key: 'category', label: 'Category', render: (v) => EXPENSE_CATEGORY_LABELS[v] || v || '—' },
    { key: 'description', label: 'Description' },
    { key: 'vendor', label: 'Vendor', render: (v) => v || '—' },
    { key: 'amount', label: 'Amount (₹)', render: (v) => formatCurrency(v), align: 'right' },
    { key: 'trip', label: 'Trip', render: (_, row) => row.trip?.tripNumber || (row.tripId ? `#${row.tripId}` : '—') },
    {
      key: 'receiptUrl',
      label: 'Receipt',
      render: (v) => (v ? (
        <Tooltip title="View receipt">
          <IconButton size="small" onClick={() => window.open(assetUrl(v), '_blank')} sx={{ color: 'var(--vc2-navy)' }}>
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : '—'),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => { setEditItem(row); setIsModalOpen(true); }}>Edit</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      if (editItem) await expenseService.update(editItem.id, formData);
      else await expenseService.create(formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save expense');
    }
  };

  const handleDelete = async () => {
    try {
      await expenseService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete expense');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const params = {};
      if (vehicleFilterId) params.vehicleId = vehicleFilterId;
      if (categoryFilter) params.category = categoryFilter;
      if (!allTime) {
        const month = String(selectedMonth + 1).padStart(2, '0');
        const lastDay = new Date(selectedYear, selectedMonth + 1, 0).getDate();
        params.from = `${selectedYear}-${month}-01`;
        params.to = `${selectedYear}-${month}-${String(lastDay).padStart(2, '0')}`;
      }
      await exportService.downloadExpenses(params);
      toast.success('Expenses exported to Excel');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export expenses. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (busy) return <LoadingSpinner msg="Loading expenses..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            EXPENSES ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Showing {filtered.length} — {formatCurrency(filteredTotal)}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            disabled={exporting}
            onClick={handleExport}
            sx={{ fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          >
            {exporting ? 'EXPORTING...' : 'EXPORT EXCEL'}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
            onClick={() => { setEditItem(null); setIsModalOpen(true); }}
          >
            ADD EXPENSE
          </Button>
        </Box>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
        <TextField
          type="month"
          label="Month"
          value={`${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`}
          onChange={(e) => {
            const [y, m] = e.target.value.split('-');
            if (y && m) { setSelectedYear(+y); setSelectedMonth(+m - 1); }
          }}
          sx={{ width: 200 }}
          slotProps={{ inputLabel: { shrink: true } }}
          disabled={allTime}
        />
        <FormControlLabel control={<Switch checked={allTime} onChange={(_, v) => setAllTime(v)} />} label="All time" />
        <TextField select label="Vehicle" value={vehicleFilterId} onChange={(e) => setVehicleFilterId(e.target.value)} sx={{ width: 200 }}>
          <MenuItem value="">All Vehicles</MenuItem>
          {vehicles.map((v) => <MenuItem key={v.id} value={v.id}>{v.registrationNumber}</MenuItem>)}
        </TextField>
        <TextField select label="Category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} sx={{ width: 200 }}>
          <MenuItem value="">All Categories</MenuItem>
          {EXPENSE_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
        </TextField>
      </Box>

      <DataTable columns={cols} rows={filtered} emptyMessage="No expenses found for these filters." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Expense' : 'Add Expense'}
        </DialogTitle>
        <DialogContent>
          <ExpenseForm initialData={editItem} onSubmit={handleSubmit} onCancel={() => setIsModalOpen(false)} />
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
