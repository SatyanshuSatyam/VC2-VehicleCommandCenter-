import { useState } from 'react';
import { Box, TextField, Button, Stack, Alert } from '@mui/material';
import { validators } from '../../utils/validators';

const ClientForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          name: initialData.name || '',
          phone: initialData.phone || '',
          email: initialData.email || '',
          company: initialData.company || '',
          address: initialData.address || '',
          gstNumber: initialData.gstNumber || '',
          notes: initialData.notes || '',
        }
      : { name: '', phone: '', email: '', company: '', address: '', gstNumber: '', notes: '' }
  );
  const [errors, setErrors] = useState({});

  const validate = () => {
    const err = {};
    if (!form.name?.trim()) err.name = 'Name is required';
    const phoneCheck = validators.phone(form.phone);
    if (phoneCheck !== true) err.phone = phoneCheck;
    const emailCheck = validators.email(form.email);
    if (emailCheck !== true) err.email = emailCheck;
    const gstCheck = validators.gst(form.gstNumber);
    if (gstCheck !== true) err.gstNumber = gstCheck;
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
        label="Email"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Company"
        name="company"
        value={form.company}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="Address"
        name="address"
        value={form.address}
        onChange={handleChange}
        fullWidth
        multiline
        rows={2}
      />
      <TextField
        label="GST Number"
        name="gstNumber"
        value={form.gstNumber}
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
          {initialData ? 'Update' : 'Add'} Client
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default ClientForm;
