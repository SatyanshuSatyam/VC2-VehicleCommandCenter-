import { useMemo, useState } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, Typography } from '@mui/material';

import { formatCurrency } from '../../utils/formatters';

const today = () => new Date().toISOString().slice(0, 10);
const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const PaymentForm = ({ initialData = null, clients = [], bookings = [], onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          clientId: initialData.clientId || '',
          bookingId: initialData.bookingId || '',
          invoiceNumber: initialData.invoiceNumber || '',
          amountBilled: initialData.amountBilled ?? '',
          amountReceived: initialData.amountReceived ?? 0,
          date: toDateValue(initialData.date) || today(),
          notes: initialData.notes || '',
        }
      : {
          clientId: '',
          bookingId: '',
          invoiceNumber: '',
          amountBilled: '',
          amountReceived: 0,
          date: today(),
          notes: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const clientBookings = useMemo(
    () => bookings.filter((b) => !form.clientId || String(b.clientId) === String(form.clientId)),
    [bookings, form.clientId]
  );

  const pendingPreview = useMemo(() => {
    const billed = parseFloat(form.amountBilled);
    const received = parseFloat(form.amountReceived || 0);
    if (!Number.isFinite(billed) || !Number.isFinite(received)) return null;
    return billed - received;
  }, [form.amountBilled, form.amountReceived]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'clientId') {
        const booking = bookings.find((b) => String(b.id) === String(next.bookingId));
        if (booking && String(booking.clientId) !== String(value)) next.bookingId = '';
      }
      return next;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const err = {};
    if (!form.clientId) err.clientId = 'Client is required';
    const billed = parseFloat(form.amountBilled);
    const received = parseFloat(form.amountReceived || 0);
    if (!form.amountBilled || !Number.isFinite(billed) || billed <= 0) {
      err.amountBilled = 'Enter a valid billed amount';
    }
    if (!Number.isFinite(received) || received < 0) {
      err.amountReceived = 'Enter a valid received amount';
    } else if (Number.isFinite(billed) && received > billed) {
      err.amountReceived = 'Amount received cannot be more than amount billed';
    }
    if (!form.date) err.date = 'Date is required';
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        clientId: Number(form.clientId),
        bookingId: form.bookingId ? Number(form.bookingId) : null,
        invoiceNumber: form.invoiceNumber.trim(),
        amountBilled: parseFloat(form.amountBilled),
        amountReceived: parseFloat(form.amountReceived || 0),
        date: form.date,
        notes: form.notes,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Object.keys(errors).length > 0 && <Alert severity="error">Please fix the errors below</Alert>}

      <TextField label="Client" name="clientId" select value={form.clientId} onChange={handleChange}
        error={!!errors.clientId} helperText={errors.clientId} fullWidth>
        <MenuItem value="">Select client</MenuItem>
        {clients.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}{c.phone ? ` — ${c.phone}` : ''}</MenuItem>)}
      </TextField>

      <TextField label="Booking (optional)" name="bookingId" select value={form.bookingId} onChange={handleChange}
        fullWidth disabled={!form.clientId}>
        <MenuItem value="">— None —</MenuItem>
        {clientBookings.map((b) => (
          <MenuItem key={b.id} value={b.id}>
            #{b.bookingNumber}{b.vehicle?.registrationNumber ? ` — ${b.vehicle.registrationNumber}` : ''}
          </MenuItem>
        ))}
      </TextField>

      <TextField label="Invoice Number" name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} fullWidth />

      <Stack direction="row" gap={2}>
        <TextField label="Amount Billed (₹)" name="amountBilled" type="number" value={form.amountBilled}
          onChange={handleChange} error={!!errors.amountBilled} helperText={errors.amountBilled} fullWidth />
        <TextField label="Amount Received (₹)" name="amountReceived" type="number" value={form.amountReceived}
          onChange={handleChange} error={!!errors.amountReceived} helperText={errors.amountReceived} fullWidth />
      </Stack>

      {pendingPreview !== null && pendingPreview >= 0 && (
        <Typography variant="body2" color="text.secondary">
          Pending amount: <strong>{formatCurrency(pendingPreview)}</strong>
        </Typography>
      )}

      <TextField label="Date" name="date" type="date" value={form.date} onChange={handleChange}
        error={!!errors.date} helperText={errors.date} fullWidth slotProps={{ inputLabel: { shrink: true } }} />

      <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} fullWidth multiline rows={2} />

      <Stack direction="row" gap={1} sx={{ mt: 1 }}>
        <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {submitting ? 'Saving...' : initialData ? 'Update Payment' : 'Add Payment'}
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default PaymentForm;
