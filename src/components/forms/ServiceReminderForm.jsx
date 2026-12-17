import { useState } from 'react';
import { Box, TextField, Button, Stack, Alert, MenuItem } from '@mui/material';

const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const ServiceReminderForm = ({ initialData = null, vehicles = [], onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          vehicleId: initialData.vehicleId || '',
          title: initialData.title || '',
          dueDate: toDateValue(initialData.dueDate),
          dueOdometer: initialData.dueOdometer ?? '',
          notes: initialData.notes || '',
        }
      : {
          vehicleId: '',
          title: '',
          dueDate: '',
          dueOdometer: '',
          notes: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const err = {};
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.title?.trim()) err.title = 'Title is required';
    if (!form.dueDate && !form.dueOdometer) {
      err.dueDate = 'Set a due date and/or a due odometer reading';
    }
    if (form.dueOdometer && parseFloat(form.dueOdometer) < 0) {
      err.dueOdometer = 'Due odometer must be 0 or more';
    }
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
        vehicleId: Number(form.vehicleId),
        title: form.title.trim(),
        dueDate: form.dueDate || null,
        dueOdometer: form.dueOdometer === '' ? null : parseFloat(form.dueOdometer),
        notes: form.notes,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Object.keys(errors).length > 0 && <Alert severity="error">Please fix the errors below</Alert>}

      <TextField label="Vehicle" name="vehicleId" select value={form.vehicleId} onChange={handleChange}
        error={!!errors.vehicleId} helperText={errors.vehicleId} fullWidth>
        <MenuItem value="">Select vehicle</MenuItem>
        {vehicles.map((v) => (
          <MenuItem key={v.id} value={v.id}>{v.registrationNumber} — {v.model}</MenuItem>
        ))}
      </TextField>

      <TextField label="Title" name="title" value={form.title} onChange={handleChange}
        error={!!errors.title} helperText={errors.title} placeholder="e.g. Oil change / Full service" fullWidth />

      <Stack direction="row" gap={2}>
        <TextField label="Due Date" name="dueDate" type="date" value={form.dueDate} onChange={handleChange}
          error={!!errors.dueDate} helperText={errors.dueDate} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Due Odometer (km)" name="dueOdometer" type="number" value={form.dueOdometer}
          onChange={handleChange} error={!!errors.dueOdometer} helperText={errors.dueOdometer} fullWidth />
      </Stack>

      <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} fullWidth multiline rows={2} />

      <Stack direction="row" gap={1} sx={{ mt: 1 }}>
        <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {submitting ? 'Saving...' : initialData ? 'Update Reminder' : 'Add Reminder'}
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default ServiceReminderForm;
