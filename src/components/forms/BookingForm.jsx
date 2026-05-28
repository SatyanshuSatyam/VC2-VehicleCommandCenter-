import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress } from '@mui/material';
import { clientService } from '../../services/clientService';
import { vehicleService } from '../../services/vehicleService';
import { driverService } from '../../services/driverService';

const BookingForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          clientId: initialData.clientId || '',
          vehicleId: initialData.vehicleId || '',
          driverId: initialData.driverId || '',
          pickupLocation: initialData.pickupLocation || '',
          dropLocation: initialData.dropLocation || '',
          startDate: initialData.startDate || '',
          endDate: initialData.endDate || '',
          fare: initialData.fare || '',
          advanceAmount: initialData.advanceAmount || '',
          notes: initialData.notes || '',
          status: initialData.status || 'pending',
        }
      : {
          clientId: '',
          vehicleId: '',
          driverId: '',
          pickupLocation: '',
          dropLocation: '',
          startDate: '',
          endDate: '',
          fare: '',
          advanceAmount: '',
          notes: '',
          status: 'pending',
        }
  );
  const [errors, setErrors] = useState({});
  const [clients, setClients] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      clientService.getAll(),
      vehicleService.getAll(),
      driverService.getAll(),
    ])
      .then(([c, v, d]) => {
        setClients(c.data.data || []);
        setVehicles(v.data.data || []);
        setDrivers(d.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const err = {};
    if (!form.clientId) err.clientId = 'Client is required';
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.pickupLocation?.trim()) err.pickupLocation = 'Pickup location is required';
    if (!form.dropLocation?.trim()) err.dropLocation = 'Drop location is required';
    if (!form.startDate) err.startDate = 'Start date is required';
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
    if (payload.startDate) payload.startDate = new Date(payload.startDate).toISOString();
    if (payload.endDate) payload.endDate = new Date(payload.endDate).toISOString();
    if (payload.fare) payload.fare = parseFloat(payload.fare) || 0;
    if (payload.advanceAmount) payload.advanceAmount = parseFloat(payload.advanceAmount) || 0;
    onSubmit(payload);
  };

  if (loading) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}
      <TextField
        label="Client"
        name="clientId"
        select
        value={form.clientId}
        onChange={handleChange}
        error={!!errors.clientId}
        helperText={errors.clientId}
        fullWidth
      >
        {clients.map(c => (
          <MenuItem key={c.id} value={c.id}>
            {c.name}
          </MenuItem>
        ))}
      </TextField>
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
        label="Driver (Optional)"
        name="driverId"
        select
        value={form.driverId}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="">— None —</MenuItem>
        {drivers.map(d => (
          <MenuItem key={d.id} value={d.id}>
            {d.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Pickup Location"
        name="pickupLocation"
        value={form.pickupLocation}
        onChange={handleChange}
        error={!!errors.pickupLocation}
        helperText={errors.pickupLocation}
        fullWidth
      />
      <TextField
        label="Drop Location"
        name="dropLocation"
        value={form.dropLocation}
        onChange={handleChange}
        error={!!errors.dropLocation}
        helperText={errors.dropLocation}
        fullWidth
      />
      <TextField
        label="Start Date & Time"
        name="startDate"
        type="datetime-local"
        value={form.startDate}
        onChange={handleChange}
        error={!!errors.startDate}
        helperText={errors.startDate}
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        label="End Date & Time"
        name="endDate"
        type="datetime-local"
        value={form.endDate}
        onChange={handleChange}
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        label="Fare (₹)"
        name="fare"
        type="number"
        value={form.fare}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Advance Amount (₹)"
        name="advanceAmount"
        type="number"
        value={form.advanceAmount}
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
      <TextField
        label="Status"
        name="status"
        select
        value={form.status}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="confirmed">Confirmed</MenuItem>
        <MenuItem value="ongoing">Ongoing</MenuItem>
        <MenuItem value="completed">Completed</MenuItem>
        <MenuItem value="cancelled">Cancelled</MenuItem>
      </TextField>
      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} Booking
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default BookingForm;
