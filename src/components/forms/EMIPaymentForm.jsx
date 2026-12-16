import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress } from '@mui/material';
import { vehicleService } from '../../services/vehicleService';

const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const EMIPaymentForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          vehicleId: initialData.vehicleId || '',
          installmentNumber: initialData.installmentNumber ?? '',
          amount: initialData.amount ?? '',
          dueDate: toDateValue(initialData.dueDate),
          paidDate: toDateValue(initialData.paidDate),
          status: initialData.status || 'pending',
          transactionId: initialData.transactionId || '',
        }
      : {
          vehicleId: '',
          installmentNumber: '',
          amount: '',
          dueDate: '',
          paidDate: '',
          status: 'pending',
          transactionId: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vehicleService.getAll()
      .then((r) => setVehicles(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const err = {};
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.installmentNumber || parseInt(form.installmentNumber, 10) < 1) err.installmentNumber = 'Enter a valid installment number';
    if (!form.amount || parseFloat(form.amount) <= 0) err.amount = 'Enter a valid amount';
    if (!form.dueDate) err.dueDate = 'Due date is required';
    return err;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }
    onSubmit({
      ...form,
      vehicleId: Number(form.vehicleId),
      installmentNumber: parseInt(form.installmentNumber, 10),
      amount: parseFloat(form.amount),
      paidDate: form.paidDate || null,
      transactionId: form.transactionId || null,
    });
  };

  if (loading) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}

      <TextField label="Vehicle" name="vehicleId" select value={form.vehicleId} onChange={handleChange}
        error={!!errors.vehicleId} helperText={errors.vehicleId} fullWidth>
        {vehicles.map((v) => (
          <MenuItem key={v.id} value={v.id}>{v.registrationNumber} — {v.model}</MenuItem>
        ))}
      </TextField>

      <TextField label="Installment Number" name="installmentNumber" type="number" value={form.installmentNumber}
        onChange={handleChange} error={!!errors.installmentNumber} helperText={errors.installmentNumber} fullWidth />

      <TextField label="Amount (₹)" name="amount" type="number" value={form.amount}
        onChange={handleChange} error={!!errors.amount} helperText={errors.amount} fullWidth />

      <TextField label="Due Date" name="dueDate" type="date" value={form.dueDate}
        onChange={handleChange} error={!!errors.dueDate} helperText={errors.dueDate}
        fullWidth slotProps={{ inputLabel: { shrink: true } }} />

      <TextField label="Status" name="status" select value={form.status} onChange={handleChange} fullWidth>
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="paid">Paid</MenuItem>
        <MenuItem value="overdue">Overdue</MenuItem>
      </TextField>

      {form.status === 'paid' && (
        <>
          <TextField label="Paid Date" name="paidDate" type="date" value={form.paidDate}
            onChange={handleChange} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
          <TextField label="Transaction ID" name="transactionId" value={form.transactionId}
            onChange={handleChange} fullWidth />
        </>
      )}

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} EMI Payment
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default EMIPaymentForm;
