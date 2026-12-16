import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MetricCard from '../components/common/MetricCard';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EMIPaymentForm from '../components/forms/EMIPaymentForm';
import { emiService } from '../services/emiService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { EMI_STATUS_COLORS } from '../utils/constants';

const EMIPayments = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmMarkPaid, setConfirmMarkPaid] = useState(null);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await emiService.getAll();
      setRows(res.data.data || []);
    } catch (err) {
      setError('Failed to load EMI payments. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const isOverdue = (dueDate, status) => {
    if (status === 'paid') return false;
    return status === 'overdue' || new Date(dueDate) < new Date();
  };

  const now = new Date();
  const summaryData = {
    dueThisMonth: rows
      .filter((r) => {
        const dueDate = new Date(r.dueDate);
        return dueDate.getMonth() === now.getMonth()
          && dueDate.getFullYear() === now.getFullYear()
          && r.status !== 'paid';
      })
      .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
    paidThisMonth: rows
      .filter((r) => {
        if (!r.paidDate || r.status !== 'paid') return false;
        const paidDate = new Date(r.paidDate);
        return paidDate.getMonth() === now.getMonth() && paidDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
    overdueCount: rows.filter((r) => isOverdue(r.dueDate, r.status)).length,
  };

  const cols = [
    { key: 'vehicle', label: 'Vehicle', render: (_, row) => row.vehicle?.registrationNumber || '—' },
    { key: 'installmentNumber', label: 'Installment', render: (v) => `#${v}`, align: 'center' },
    { key: 'amount', label: 'Amount (₹)', render: (v) => formatCurrency(v), align: 'right' },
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
    { key: 'paidDate', label: 'Paid Date', render: (v) => (v ? formatDate(v) : '—') },
    { key: 'transactionId', label: 'Transaction', render: (v) => v || '—' },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Chip label={v} color={EMI_STATUS_COLORS[v] || 'default'} size="small" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {row.status !== 'paid' && (
            <Button size="small" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)', fontSize: '0.75rem' }}
              onClick={() => setConfirmMarkPaid(row)}>
              Mark Paid
            </Button>
          )}
          <Button size="small" variant="outlined"
            onClick={() => { setEditItem(row); setIsModalOpen(true); }}>
            Edit
          </Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      if (editItem) await emiService.update(editItem.id, formData);
      else await emiService.create(formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save EMI payment');
    }
  };

  const handleMarkPaid = async () => {
    try {
      await emiService.markPaid(confirmMarkPaid.id, { paidDate: new Date().toISOString().slice(0, 10) });
      setConfirmMarkPaid(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark as paid');
    }
  };

  const handleDelete = async () => {
    try {
      await emiService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete EMI payment');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading EMI payments..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            EMI PAYMENTS ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">Vehicle loan installments</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
        >
          ADD EMI
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 2, mb: 3 }}>
        <MetricCard title="Due This Month" value={formatCurrency(summaryData.dueThisMonth)} />
        <MetricCard title="Paid This Month" value={formatCurrency(summaryData.paidThisMonth)} accent />
        <MetricCard title="Overdue Count" value={summaryData.overdueCount} />
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <DataTable columns={cols} rows={rows} emptyMessage="No EMI payments found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit EMI Payment' : 'Add EMI Payment'}
        </DialogTitle>
        <DialogContent>
          <EMIPaymentForm initialData={editItem} onSubmit={handleSubmit} onCancel={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete EMI Payment"
        message={`Delete this EMI payment (${formatCurrency(confirmDelete?.amount)})?`}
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
