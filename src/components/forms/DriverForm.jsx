import { useState } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert } from '@mui/material';
import { validators } from '../../utils/validators';

const DriverForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          name: initialData.name || '',
          phone: initialData.phone || '',
          licenseNumber: initialData.licenseNumber || '',
          licenseExpiry: initialData.licenseExpiry || '',
          address: initialData.address || '',
          status: initialData.status || 'available',
          standardRate: initialData.standardRate || '',
          overtimeRate: initialData.overtimeRate || '',
          standardHours: initialData.standardHours || 12,
        }
      : { name: '', phone: '', licenseNumber: '', licenseExpiry: '', address: '', status: 'available', standardRate: '', overtimeRate: '', standardHours: 12 }
  );
  const [errors, setErrors] = useState({});

  const validate = () => {
    const err = {};
    if (!form.name?.trim()) err.name = 'Name is required';
    const phoneCheck = validators.phone(form.phone);
    if (phoneCheck !== true) err.phone = phoneCheck;
    const lic = validators.license(form.licenseNumber);
    if (lic !== true) err.licenseNumber = lic;
    if (!form.licenseExpiry) err.licenseExpiry = 'License expiry is required';
    if (!form.standardRate || parseFloat(form.standardRate) <= 0) err.standardRate = 'Standard rate is required';
    if (!form.overtimeRate || parseFloat(form.overtimeRate) < parseFloat(form.standardRate || 0)) err.overtimeRate = 'Overtime must be >= standard rate';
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
    onSubmit({ ...form, standardRate: parseFloat(form.standardRate), overtimeRate: parseFloat(form.overtimeRate), standardHours: parseInt(form.standardHours, 10) });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3, gap: 2, display: 'flex', flexDirection: 'column' }}>
      {Object.keys(errors).length > 0 && (
        <Alert severity="error">Please fix the errors below before submitting.</Alert>
      )}
      <TextField
        label="Name"
        name="name"
        value={form.name}
        onChange={handleChange}
        error={!!errors.name}
        helperText={errors.name}
        fullWidth
      />
      <TextField
        label="Phone"
        name="phone"
        value={form.phone}
        onChange={handleChange}
        error={!!errors.phone}
        helperText={errors.phone}
        fullWidth
      />
      <TextField
        label="License Number"
        name="licenseNumber"
        value={form.licenseNumber}
        onChange={handleChange}
        error={!!errors.licenseNumber}
        helperText={errors.licenseNumber}
        fullWidth
      />
      <TextField
        label="License Expiry"
        name="licenseExpiry"
        type="date"
        value={form.licenseExpiry}
        onChange={handleChange}
        error={!!errors.licenseExpiry}
        helperText={errors.licenseExpiry}
        fullWidth
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="Address"
        name="address"
        value={form.address}
        onChange={handleChange}
        fullWidth
        multiline
        rows={3}
      />
      <TextField
        label="Status"
        name="status"
        select
        value={form.status}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="available">Available</MenuItem>
        <MenuItem value="on-trip">On Trip</MenuItem>
        <MenuItem value="off-duty">Off Duty</MenuItem>
      </TextField>
      <TextField
        label="Standard Rate"
        name="standardRate"
        value={form.standardRate}
        onChange={handleChange}
        error={!!errors.standardRate}
        helperText={errors.standardRate}
        fullWidth
      />
      <TextField
        label="Overtime Rate"
        name="overtimeRate"
        value={form.overtimeRate}
        onChange={handleChange}
        error={!!errors.overtimeRate}
        helperText={errors.overtimeRate}
        fullWidth
      />
      <TextField
        label="Standard Hours"
        name="standardHours"
        type="number"
        value={form.standardHours}
        onChange={handleChange}
        fullWidth
      />
      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} Driver
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default DriverForm;
