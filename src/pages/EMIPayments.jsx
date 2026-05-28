import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, Grid } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MetricCard from '../components/common/MetricCard';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EMIPaymentForm from '../components/forms/EMIPaymentForm';
import { emiService } from '../services/emiService';
import { vehicleService } from '../services/vehicleService';
import { formatCurrency, formatDate } from '../utils/formatters';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const EMIPayments = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmMarkPaid, setConfirmMarkPaid] = useState(null);
  const [vehicles, setVehicles] = useState({});

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [e, v] = await Promise.all([emiService.getAll(), vehicleService.getAll()]);
      setRows(e.data.data || []);
      const vehicleMap = {};
      (v.data.data || []).forEach(x => (vehicleMap[x.id] = x));
      setVehicles(vehicleMap);
    } catch (err) {
      setError('Failed to load EMI payments. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isOverdue = (dueDate, status) => {
    if (status === 'paid') return false;
    return new Date(dueDate) < new Date();
  };

  const summaryData = {
    dueThisMonth: rows
      .filter(r => {
        const dueDate = new Date(r.dueDate);
        const now = new Date();
        return (
          dueDate.getMonth() === now.getMonth() &&
          dueDate.getFullYear() === now.getFullYear() &&
          r.status !== 'paid'
        );
      })
      .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
    paidThisMonth: rows
      .filter(r => {
        const paidDate = r.paidDate ? new Date(r.paidDate) : null;
        const now = new Date();
        return (
          paidDate &&
          paidDate.getMonth() === now.getMonth() &&
          paidDate.getFullYear() === now.getFullYear() &&
          r.status === 'paid'
        );
      })
      .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
    overdueCount: rows.filter(r => isOverdue(r.dueDate, r.status)).length,
  };

  const cols = [
    { key: 'vehicleId', label: 'Vehicle', render: v => vehicles[v]?.registrationNumber || '—' },
    { key: 'lenderName', label: 'Lender' },
    { key: 'emiMonth', label: 'EMI Month' },
    { key: 'amount', label: 'Amount (₹)', render: v => formatCurrency(v), align: 'right' },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (v, row) => (
        <span style={{ color: isOverdue(v, row.status) ? '#d32f2f' : 'inherit', fontWeight: isOverdue(v, row.status) ? 600 : 400 }}>
          {isOverdue(v, row.status) && '🔴 '}
          {formatDate(v)}
        </span>
      ),
    },
    { key: 'paidDate', label: 'Paid Date', render: v => (v ? formatDate(v) : '—') },
    {
      key: 'status',
      label: 'Status',
      render: v => (
        <Chip
          label={v}
          color={v === 'paid' ? 'success' : v === 'overdue' ? 'error' : 'warning'}
          size="small"
        />
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {row.status !== 'paid' && (
            <Button
              size="small"
              variant="contained"
              sx={{ bgcolor: 'var(--vc2-navy)', fontSize: '0.75rem' }}
              onClick={() => setConfirmMarkPaid(row)}
            >
              Mark Paid
            </Button>
          )}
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
      await emiService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert('Failed to delete EMI payment');
      console.error(err);
    }
  };

  const handleMarkPaid = async () => {
    try {
      await emiService.markPaid(confirmMarkPaid.id, { paidDate: new Date().toISOString().split('T')[0] });
      setConfirmMarkPaid(null);
      fetchData();
    } catch (err) {
      alert('Failed to mark as paid');
      console.error(err);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editItem) {
        await emiService.update(editItem.id, formData);
      } else {
        await emiService.create(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Failed to save EMI payment');
      console.error(err);
    }
  };

  if (busy) return <LoadingSpinner msg="Loading EMI payments..." />;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            EMI PAYMENTS ({rows.length})
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
            onClick={handleAdd}
          >
            ADD EMI
          </Button>
        </Box>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Due This Month"
              value={formatCurrency(summaryData.dueThisMonth)}
              icon={<TrendingDownIcon fontSize="inherit" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Paid This Month"
              value={formatCurrency(summaryData.paidThisMonth)}
              icon={<TrendingDownIcon fontSize="inherit" />}
              accent
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Overdue Count"
              value={summaryData.overdueCount}
              icon={<TrendingDownIcon fontSize="inherit" />}
            />
          </Grid>
        </Grid>
      </Box>
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <DataTable
        columns={cols}
        rows={rows}
        emptyMessage="No EMI payments found."
      />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit EMI Payment' : 'Add EMI Payment'}
        </DialogTitle>
        <DialogContent>
          <EMIPaymentForm
            initialData={editItem}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete EMI Payment"
        message={`Are you sure you want to delete this EMI payment (${formatCurrency(confirmDelete?.amount)})?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />

      <ConfirmDialog
        open={!!confirmMarkPaid}
        title="Mark as Paid"
        message={`Mark EMI payment of ${formatCurrency(confirmMarkPaid?.amount)} as paid? Paid date will be set to today.`}
        onConfirm={handleMarkPaid}
        onCancel={() => setConfirmMarkPaid(null)}
      />
    </Box>
  );
};
export default EMIPayments;
