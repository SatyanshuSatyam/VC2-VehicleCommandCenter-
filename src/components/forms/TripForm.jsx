import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress, Typography } from '@mui/material';
import { bookingService } from '../../services/bookingService';

const TripForm = ({ initialData = null, onSubmit, onCancel }) => {
  const isCompleteMode = initialData && initialData.status === 'ongoing';

  const [form, setForm] = useState(
    initialData
      ? {
          bookingId: initialData.bookingId || '',
          startOdometer: initialData.startOdometer || '',
          startFuelLevel: initialData.startFuelLevel || '',
          notes: initialData.notes || '',
          endOdometer: initialData.endOdometer || '',
          endFuelLevel: initialData.endFuelLevel || '',
          completionNotes: initialData.completionNotes || '',
        }
      : {
          bookingId: '',
          startOdometer: '',
          startFuelLevel: '',
          notes: '',
          endOdometer: '',
          endFuelLevel: '',
          completionNotes: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData) {
      bookingService
        .getAll({ status: 'confirmed' })
        .then(r => {
          setBookings(r.data.data || []);
        })
        .finally(() => setLoading(false));
    }
  }, [initialData]);

  const calculateTotalKm = () => {
    if (form.startOdometer && form.endOdometer) {
      return Math.max(0, form.endOdometer - form.startOdometer);
    }
    return 0;
  };

  const validate = () => {
    const err = {};
    if (!initialData && !form.bookingId) err.bookingId = 'Booking is required';
    if (!form.startOdometer) err.startOdometer = 'Start odometer is required';
    if (isCompleteMode && !form.endOdometer) err.endOdometer = 'End odometer is required';
    if (isCompleteMode && form.endOdometer <= form.startOdometer) {
      err.endOdometer = 'End odometer must be greater than start';
    }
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
    onSubmit(form);
  };

  if (loading && !initialData) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}

      {isCompleteMode ? (
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'var(--vc2-navy)' }}>
          Complete Trip
        </Typography>
      ) : (
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'var(--vc2-navy)' }}>
          Start New Trip
        </Typography>
      )}

      {!initialData && (
        <TextField
          label="Booking"
          name="bookingId"
          select
          value={form.bookingId}
          onChange={handleChange}
          error={!!errors.bookingId}
          helperText={errors.bookingId}
          fullWidth
        >
          {bookings.map(b => (
            <MenuItem key={b.id} value={b.id}>
              Booking #{b.id}
            </MenuItem>
          ))}
        </TextField>
      )}

      <TextField
        label="Start Odometer (km)"
        name="startOdometer"
        type="number"
        value={form.startOdometer}
        onChange={handleChange}
        error={!!errors.startOdometer}
        helperText={errors.startOdometer}
        fullWidth
        disabled={isCompleteMode}
      />
      <TextField
        label="Start Fuel Level (%)"
        name="startFuelLevel"
        type="number"
        inputProps={{ min: 0, max: 100 }}
        value={form.startFuelLevel}
        onChange={handleChange}
        fullWidth
        disabled={isCompleteMode}
      />
      <TextField
        label="Notes"
        name="notes"
        value={form.notes}
        onChange={handleChange}
        fullWidth
        multiline
        rows={2}
        disabled={isCompleteMode}
      />

      {isCompleteMode && (
        <>
          <Box sx={{ bgcolor: 'rgba(26, 58, 107, 0.05)', p: 2, borderRadius: 1, my: 1 }}>
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
              Complete Trip Details
            </Typography>
            <TextField
              label="End Odometer (km)"
              name="endOdometer"
              type="number"
              value={form.endOdometer}
              onChange={handleChange}
              error={!!errors.endOdometer}
              helperText={errors.endOdometer}
              fullWidth
              sx={{ mb: 1 }}
            />
            <TextField
              label="End Fuel Level (%)"
              name="endFuelLevel"
              type="number"
              inputProps={{ min: 0, max: 100 }}
              value={form.endFuelLevel}
              onChange={handleChange}
              fullWidth
              sx={{ mb: 2 }}
            />
            <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: 1, border: '1px solid var(--vc2-border)', mb: 2 }}>
              <Typography variant="body2">
                <strong>Total Distance:</strong> {calculateTotalKm()} km
              </Typography>
            </Box>
            <TextField
              label="Completion Notes"
              name="completionNotes"
              value={form.completionNotes}
              onChange={handleChange}
              fullWidth
              multiline
              rows={2}
            />
          </Box>
        </>
      )}

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {isCompleteMode ? 'Complete' : 'Start'} Trip
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default TripForm;
