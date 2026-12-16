import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress } from '@mui/material';
import { clientService } from '../../services/clientService';
import { vehicleService } from '../../services/vehicleService';

const emptyForm = {
  clientId: '',
  vehicleId: '',
  rentalType: 'daily',
  rate: '',
  startDate: '',
  endDate: '',
  advancePayment: '',
  status: 'active',
  notes: '',
};

const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const BookingForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          clientId: initialData.clientId || '',
          vehicleId: initialData.vehicleId || '',
          rentalType: initialData.rentalType || 'daily',
          rate: initialData.rate ?? '',
          startDate: toDateValue(initialData.startDate),
          endDate: toDateValue(initialData.endDate),
          advancePayment: initialData.advancePayment ?? '',
          status: initialData.status || 'active',
          notes: initialData.notes || '',
        }
      : emptyForm
  );
  const [errors, setErrors] = useState({});
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([clientService.getAll(), vehicleService.getAll()])
      .then(([c, v]) => {
        setClients(c.data.data || []);
        setVehicles(v.data.data || []);
      })
      .catch(() => setLoadError('Could not load clients/vehicles.'))
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const err = {};
    if (!form.clientId) err.clientId = 'Client is required';
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.rentalType) err.rentalType = 'Rental type is required';
    if (!form.rate || parseFloat(form.rate) <= 0) err.rate = 'Enter a valid rate';
    if (!form.startDate) err.startDate = 'Start date is required';
    if (form.endDate && form.endDate < form.startDate) err.endDate = 'End date cannot be before start date';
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
      clientId: Number(form.clientId),
      vehicleId: Number(form.vehicleId),
      rate: parseFloat(form.rate),
      advancePayment: parseFloat(form.advancePayment) || 0,
      endDate: form.endDate || null,
    });
  };

  if (loading) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  const rateLabel = {
    daily: 'Rate (₹ per day)',
    monthly: 'Rate (₹ per month)',
    'per-km': 'Rate (₹ per km)',
  }[form.rentalType] || 'Rate (₹)';

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {loadError && <Alert severity="error">{loadError}</Alert>}
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}

      <TextField label="Client" name="clientId" select value={form.clientId} onChange={handleChange}
        error={!!errors.clientId} helperText={errors.clientId} fullWidth>
        {clients.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
      </TextField>

      <TextField label="Vehicle" name="vehicleId" select value={form.vehicleId} onChange={handleChange}
        error={!!errors.vehicleId} helperText={errors.vehicleId} fullWidth>
        {vehicles.map((v) => (
          <MenuItem key={v.id} value={v.id}>{v.registrationNumber} — {v.model}</MenuItem>
        ))}
      </TextField>

      <TextField label="Rental Type" name="rentalType" select value={form.rentalType} onChange={handleChange}
        error={!!errors.rentalType} helperText={errors.rentalType} fullWidth>
        <MenuItem value="daily">Daily</MenuItem>
        <MenuItem value="monthly">Monthly</MenuItem>
        <MenuItem value="per-km">Per KM</MenuItem>
      </TextField>

      <TextField label={rateLabel} name="rate" type="number" value={form.rate} onChange={handleChange}
        error={!!errors.rate} helperText={errors.rate} fullWidth />

      <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={handleChange}
        error={!!errors.startDate} helperText={errors.startDate} fullWidth slotProps={{ inputLabel: { shrink: true } }} />

      <TextField label="End Date (optional)" name="endDate" type="date" value={form.endDate} onChange={handleChange}
        error={!!errors.endDate} helperText={errors.endDate} fullWidth slotProps={{ inputLabel: { shrink: true } }} />

      <TextField label="Advance Payment (₹)" name="advancePayment" type="number" value={form.advancePayment}
        onChange={handleChange} fullWidth />

      <TextField label="Status" name="status" select value={form.status} onChange={handleChange} fullWidth>
        <MenuItem value="active">Active</MenuItem>
        <MenuItem value="completed">Completed</MenuItem>
        <MenuItem value="cancelled">Cancelled</MenuItem>
      </TextField>

      <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} fullWidth multiline rows={2} />

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} Booking
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default BookingForm;
