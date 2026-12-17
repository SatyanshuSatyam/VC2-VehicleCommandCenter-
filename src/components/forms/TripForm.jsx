import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress, Typography } from '@mui/material';
import { bookingService } from '../../services/bookingService';
import { driverService } from '../../services/driverService';
import { toDateTimeInput } from '../../utils/formatters';
import { getOdometerWarnings } from '../../utils/odometer';

const TripForm = ({ initialData = null, mode = 'create', onSubmit, onCancel }) => {
  const isComplete = mode === 'complete';
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    bookingId: initialData?.bookingId || '',
    driverId: initialData?.driverId || '',
    startDateTime: initialData?.startDateTime ? toDateTimeInput(initialData.startDateTime) : toDateTimeInput(),
    startOdometer: initialData?.startOdometer ?? '',
    journeyFrom: initialData?.journeyFrom || '',
    journeyTo: initialData?.journeyTo || '',
    endDateTime: initialData?.endDateTime ? toDateTimeInput(initialData.endDateTime) : toDateTimeInput(),
    endOdometer: initialData?.endOdometer ?? '',
    notes: initialData?.notes || '',
  });
  const [errors, setErrors] = useState({});
  const [bookings, setBookings] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    Promise.all([bookingService.getAll(), driverService.getAll()])
      .then(([b, d]) => {
        setBookings(b.data.data || []);
        setDrivers(d.data.data || []);
      })
      .catch(() => setLoadError('Could not load bookings/drivers.'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));

    if (name === 'bookingId') {
      const booking = bookings.find((b) => String(b.id) === String(value));
      if (booking?.vehicle?.currentOdometer !== undefined && !form.startOdometer) {
        setForm((p) => ({ ...p, startOdometer: booking.vehicle.currentOdometer }));
      }
    }
  };

  const validate = () => {
    const err = {};
    if (isComplete) {
      if (!form.endOdometer) err.endOdometer = 'End odometer is required';
      if (!form.endDateTime) err.endDateTime = 'End date/time is required';
      if (form.endOdometer && parseFloat(form.endOdometer) <= parseFloat(initialData?.startOdometer || 0)) {
        err.endOdometer = 'End odometer must be greater than start odometer';
      }
      return err;
    }
    if (!isEdit && !form.bookingId) err.bookingId = 'Booking is required';
    if (!form.startDateTime) err.startDateTime = 'Start date/time is required';
    if (!form.startOdometer) err.startOdometer = 'Start odometer is required';
    return err;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }

    if (isComplete) {
      onSubmit({
        endDateTime: form.endDateTime,
        endOdometer: parseFloat(form.endOdometer),
        notes: form.notes,
      });
      return;
    }

    onSubmit({
      bookingId: Number(form.bookingId),
      driverId: form.driverId ? Number(form.driverId) : null,
      startDateTime: form.startDateTime,
      startOdometer: parseFloat(form.startOdometer),
      journeyFrom: form.journeyFrom,
      journeyTo: form.journeyTo,
      notes: form.notes,
    });
  };

  if (loading) return <Box sx={{ p: 3, textAlign: 'center' }}><CircularProgress /></Box>;

  const currentBooking = initialData?.booking;
  const availableDrivers = drivers.filter(
    (d) => d.status === 'available' || String(d.id) === String(form.driverId)
  );

  const selectedBooking = bookings.find((b) => String(b.id) === String(form.bookingId));
  const lastRecordedOdometer = parseFloat(
    selectedBooking?.vehicle?.currentOdometer
      ?? initialData?.booking?.vehicle?.currentOdometer
      ?? 0
  ) || 0;

  let startWarnings = [];
  if (!isComplete && form.startOdometer !== '' && form.startOdometer !== null) {
    const unchangedEdit = isEdit && parseFloat(form.startOdometer) === parseFloat(initialData?.startOdometer);
    if (!unchangedEdit) {
      startWarnings = getOdometerWarnings(form.startOdometer, lastRecordedOdometer, 'Start odometer');
    }
  }

  let endWarnings = [];
  if (isComplete && form.endOdometer !== '' && form.endOdometer !== null) {
    const baseline = lastRecordedOdometer > 0 ? lastRecordedOdometer : parseFloat(initialData?.startOdometer || 0);
    endWarnings = getOdometerWarnings(form.endOdometer, baseline, 'End odometer');
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {loadError && <Alert severity="error">{loadError}</Alert>}
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}

      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'var(--vc2-navy)' }}>
        {isComplete ? 'Complete Trip' : isEdit ? 'Edit Trip' : 'Start New Trip'}
      </Typography>

      {isComplete ? (
        <Box sx={{ p: 2, bgcolor: 'rgba(26,58,107,0.05)', borderRadius: 1 }}>
          <Typography variant="body2"><strong>Trip:</strong> {initialData?.tripNumber || `#${initialData?.id}`}</Typography>
          <Typography variant="body2"><strong>Vehicle:</strong> {currentBooking?.vehicle?.registrationNumber || '—'}</Typography>
          <Typography variant="body2"><strong>Driver:</strong> {initialData?.driver?.name || '—'}</Typography>
          <Typography variant="body2"><strong>Start odometer:</strong> {initialData?.startOdometer ?? '—'} km</Typography>
        </Box>
      ) : (
        <>
          <TextField label="Booking" name="bookingId" select value={form.bookingId} onChange={handleChange}
            disabled={isEdit} error={!!errors.bookingId} helperText={errors.bookingId} fullWidth>
            {bookings.filter((b) => b.status === 'active' || String(b.id) === String(form.bookingId)).map((b) => (
              <MenuItem key={b.id} value={b.id}>
                #{b.bookingNumber} — {b.client?.name || 'Client'} — {b.vehicle?.registrationNumber || ''}
              </MenuItem>
            ))}
          </TextField>

          <TextField label="Driver (optional)" name="driverId" select value={form.driverId} onChange={handleChange} fullWidth>
            <MenuItem value="">— None —</MenuItem>
            {availableDrivers.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
          </TextField>

          <TextField label="Start Date & Time" name="startDateTime" type="datetime-local" value={form.startDateTime}
            onChange={handleChange} error={!!errors.startDateTime} helperText={errors.startDateTime}
            fullWidth slotProps={{ inputLabel: { shrink: true } }} />

          <TextField label="Start Odometer (km)" name="startOdometer" type="number" value={form.startOdometer}
            onChange={handleChange} error={!!errors.startOdometer} helperText={errors.startOdometer} fullWidth />
          {startWarnings.map((w, idx) => <Alert key={idx} severity="warning">{w}</Alert>)}

          <Stack direction="row" gap={2}>
            <TextField label="Journey From" name="journeyFrom" value={form.journeyFrom} onChange={handleChange} fullWidth />
            <TextField label="Journey To" name="journeyTo" value={form.journeyTo} onChange={handleChange} fullWidth />
          </Stack>
        </>
      )}

      {isComplete && (
        <>
          <TextField label="End Date & Time" name="endDateTime" type="datetime-local" value={form.endDateTime}
            onChange={handleChange} error={!!errors.endDateTime} helperText={errors.endDateTime}
            fullWidth slotProps={{ inputLabel: { shrink: true } }} />
          <TextField label="End Odometer (km)" name="endOdometer" type="number" value={form.endOdometer}
            onChange={handleChange} error={!!errors.endOdometer} helperText={errors.endOdometer} fullWidth />
          {endWarnings.map((w, idx) => <Alert key={idx} severity="warning">{w}</Alert>)}
        </>
      )}

      <TextField label={isComplete ? 'Completion Notes' : 'Notes'} name="notes" value={form.notes}
        onChange={handleChange} fullWidth multiline rows={2} />

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {isComplete ? 'Complete Trip' : isEdit ? 'Update Trip' : 'Start Trip'}
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default TripForm;
