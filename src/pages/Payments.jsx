import { useState, useEffect, useMemo } from 'react';
import {
  Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, MenuItem, TextField, Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import toast from 'react-hot-toast';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PaymentForm from '../components/forms/PaymentForm';
import { paymentService } from '../services/paymentService';
import { clientService } from '../services/clientService';
import { bookingService } from '../services/bookingService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { openWhatsApp, buildPaymentReminderMessage } from '../utils/whatsapp';

const Payments = () => {
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState([]);
  const [clients, setClients] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [clientFilter, setClientFilter] = useState('');

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [p, s, c, b] = await Promise.all([
        paymentService.getAll(),
        paymentService.getSummary(),
        clientService.getAll(),
        bookingService.getAll(),
      ]);
      setRows(p.data.data || []);
      setSummary(s.data.data || []);
      setClients(c.data.data || []);
      setBookings(b.data.data || []);
    } catch (err) {
      setError('Failed to load payments. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const totals = useMemo(() => summary.reduce((acc, row) => ({
    billed: acc.billed + (Number(row.totalBilled) || 0),
    received: acc.received + (Number(row.totalReceived) || 0),
    pending: acc.pending + (Number(row.totalPending) || 0),
  }), { billed: 0, received: 0, pending: 0 }), [summary]);

  const summaryRows = useMemo(
    () => summary.map((row) => ({ ...row, id: row.clientId })),
    [summary]
  );

  const filteredPayments = useMemo(
    () => (clientFilter ? rows.filter((r) => String(r.clientId) === String(clientFilter)) : rows),
    [rows, clientFilter]
  );

  const phoneForClient = (clientId, fallbackPhone) => {
    if (fallbackPhone) return fallbackPhone;
    return clients.find((c) => String(c.id) === String(clientId))?.phone || '';
  };

  const sharePaymentReminder = (payment) => {
    const pending = parseFloat(payment.amountPending ?? payment.totalPending ?? 0) || 0;
    if (pending <= 0) {
      toast('No pending amount to remind about.', { icon: 'ℹ️' });
      return;
    }
    const phone = phoneForClient(payment.clientId ?? payment.client?.id, payment.client?.phone || payment.phone);
    if (!phone) {
      toast.error('Client has no phone number. Add one on the Clients page first.');
      return;
    }
    const message = buildPaymentReminderMessage(payment.client ? payment : {
      ...payment,
      client: { name: payment.clientName },
    });
    openWhatsApp(phone, message);
  };

  const cols = [
    { key: 'date', label: 'Date', render: (v) => formatDate(v) },
    { key: 'client', label: 'Client', render: (_, row) => <strong>{row.client?.name || '—'}</strong> },
    { key: 'booking', label: 'Booking', render: (_, row) => row.booking?.bookingNumber || '—' },
    { key: 'invoiceNumber', label: 'Invoice', render: (v) => v || '—' },
    { key: 'amountBilled', label: 'Billed', render: (v) => formatCurrency(v), align: 'right' },
    { key: 'amountReceived', label: 'Received', render: (v) => formatCurrency(v), align: 'right' },
    {
      key: 'amountPending',
      label: 'Pending',
      align: 'right',
      render: (v) => (
        <Chip
          label={formatCurrency(v)}
          color={parseFloat(v) > 0 ? 'warning' : 'success'}
          size="small"
          variant={parseFloat(v) > 0 ? 'filled' : 'outlined'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tooltip title="Send payment reminder on WhatsApp">
            <span>
              <Button
                size="small"
                variant="outlined"
                color="success"
                startIcon={<WhatsAppIcon fontSize="small" />}
                onClick={() => sharePaymentReminder(row)}
              >
                Remind
              </Button>
            </span>
          </Tooltip>
          <Button size="small" variant="outlined" onClick={() => { setEditItem(row); setIsModalOpen(true); }}>Edit</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const summaryCols = [
    { key: 'clientName', label: 'Client', render: (v) => <strong>{v}</strong> },
    { key: 'phone', label: 'Phone', render: (v, row) => phoneForClient(row.clientId, v) || '—' },
    { key: 'paymentCount', label: 'Entries', align: 'right' },
    { key: 'totalBilled', label: 'Total Billed', align: 'right', render: (v) => formatCurrency(v) },
    { key: 'totalReceived', label: 'Total Received', align: 'right', render: (v) => formatCurrency(v) },
    {
      key: 'totalPending',
      label: 'Total Pending',
      align: 'right',
      render: (v) => (
        <Chip
          label={formatCurrency(v)}
          color={Number(v) > 0 ? 'error' : 'success'}
          size="small"
          variant={Number(v) > 0 ? 'filled' : 'outlined'}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => {
        const phone = phoneForClient(row.clientId, row.phone);
        const canRemind = Number(row.totalPending) > 0 && !!phone;
        return (
          <Tooltip title={!phone ? 'Add a phone number on the Clients page' : Number(row.totalPending) <= 0 ? 'Nothing pending' : 'Send payment reminder on WhatsApp'}>
            <span>
              <Button
                size="small"
                variant="outlined"
                color="success"
                startIcon={<WhatsAppIcon fontSize="small" />}
                disabled={!canRemind}
                onClick={() => sharePaymentReminder(row)}
              >
                Remind
              </Button>
            </span>
          </Tooltip>
        );
      },
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      if (editItem) await paymentService.update(editItem.id, formData);
      else await paymentService.create(formData);
      toast.success(editItem ? 'Payment updated' : 'Payment recorded');
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save payment');
    }
  };

  const handleDelete = async () => {
    try {
      await paymentService.delete(confirmDelete.id);
      setConfirmDelete(null);
      toast.success('Payment entry deleted');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete payment');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading payments..." />;

  const statCard = { border: '1px solid var(--vc2-border)', borderRadius: 2, p: 2, bgcolor: 'var(--vc2-surface)' };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            PAYMENT TRACKER
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Amount billed, received and pending for each client
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
        >
          ADD PAYMENT
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 2, mb: 3 }}>
        <Box sx={statCard}>
          <Typography variant="caption" color="text.secondary">Total Billed</Typography>
          <Typography variant="h6" fontWeight={700}>{formatCurrency(totals.billed)}</Typography>
        </Box>
        <Box sx={statCard}>
          <Typography variant="caption" color="text.secondary">Total Received</Typography>
          <Typography variant="h6" fontWeight={700} color="success.main">{formatCurrency(totals.received)}</Typography>
        </Box>
        <Box sx={statCard}>
          <Typography variant="caption" color="text.secondary">Total Pending</Typography>
          <Typography variant="h6" fontWeight={700} color={totals.pending > 0 ? 'error.main' : 'text.primary'}>
            {formatCurrency(totals.pending)}
          </Typography>
        </Box>
      </Box>

      <Typography sx={{ fontWeight: 700, mb: 1, color: 'var(--vc2-navy)' }}>Client Balances</Typography>
      <Box sx={{ mb: 3 }}>
        <DataTable columns={summaryCols} rows={summaryRows} emptyMessage="No clients found." />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, gap: 2, flexWrap: 'wrap' }}>
        <Typography sx={{ fontWeight: 700, color: 'var(--vc2-navy)' }}>Payment Entries ({filteredPayments.length})</Typography>
        <TextField select label="Filter by client" value={clientFilter} onChange={(e) => setClientFilter(e.target.value)} sx={{ width: 240 }} size="small">
          <MenuItem value="">All Clients</MenuItem>
          {clients.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
        </TextField>
      </Box>
      <DataTable columns={cols} rows={filteredPayments} emptyMessage="No payment entries found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Payment' : 'Add Payment'}
        </DialogTitle>
        <DialogContent>
          <PaymentForm
            key={editItem?.id || 'new'}
            initialData={editItem}
            clients={clients}
            bookings={bookings}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Payment Entry"
        message={`Delete this payment entry for ${confirmDelete?.client?.name || 'this client'} (${formatCurrency(confirmDelete?.amountBilled)})?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default Payments;
