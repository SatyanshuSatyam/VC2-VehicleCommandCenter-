import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress } from '@mui/material';
import { vehicleService } from '../../services/vehicleService';

const EMIPaymentForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          vehicleId: initialData.vehicleId || '',
          amount: initialData.amount || '',
          dueDate: initialData.dueDate || '',
          paidDate: initialData.paidDate || '',
          status: initialData.status || 'pending',
          lenderName: initialData.lenderName || '',
          emiMonth: initialData.emiMonth || '',
          notes: initialData.notes || '',
        }
      : {
          vehicleId: '',
          amount: '',
          dueDate: '',
          paidDate: '',
          status: 'pending',
          lenderName: '',
          emiMonth: '',
          notes: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vehicleService
      .getAll()
      .then(r => {
        setVehicles(r.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const err = {};
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.amount || form.amount <= 0) err.amount = 'Valid amount is required';
    if (!form.dueDate) err.dueDate = 'Due date is required';
    return err;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }
    const payload = { ...form };
    payload.amount = parseFloat(payload.amount) || 0;
    if (payload.dueDate) payload.dueDate = new Date(payload.dueDate).toISOString();
    if (payload.paidDate) payload.paidDate = new Date(payload.paidDate).toISOString();
    onSubmit(payload);
  };

  if (loading) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}
      <TextField
        label="Vehicle"
        name="vehicleId"
        select
        value={form.vehicleId}
        onChange={handleChange}
        error={!!errors.vehicleId}
        helperText={errors.vehicleId}
        fullWidth
      >
        {vehicles.map(v => (
          <MenuItem key={v.id} value={v.id}>
            {v.registrationNumber}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Amount (₹)"
        name="amount"
        type="number"
        value={form.amount}
        onChange={handleChange}
        error={!!errors.amount}
        helperText={errors.amount}
        fullWidth
      />
      <TextField
        label="Due Date"
        name="dueDate"
        type="date"
        value={form.dueDate}
        onChange={handleChange}
        error={!!errors.dueDate}
        helperText={errors.dueDate}
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      {form.status === 'paid' && (
        <TextField
          label="Paid Date"
          name="paidDate"
          type="date"
          value={form.paidDate}
          onChange={handleChange}
          fullWidth
          InputLabelProps={{ shrink: true }}
        />
      )}
      <TextField
        label="Status"
        name="status"
        select
        value={form.status}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="paid">Paid</MenuItem>
        <MenuItem value="overdue">Overdue</MenuItem>
      </TextField>
      <TextField
        label="Lender Name"
        name="lenderName"
        value={form.lenderName}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="EMI Month"
        name="emiMonth"
        placeholder="e.g., June 2025"
        value={form.emiMonth}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Notes"
        name="notes"
        value={form.notes}
        onChange={handleChange}
        fullWidth
        multiline
        rows={2}
      />
      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} EMI Payment
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default EMIPaymentForm;
