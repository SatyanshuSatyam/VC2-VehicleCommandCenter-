import { useState, useEffect } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress, Typography } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { vehicleService } from '../../services/vehicleService';
import { tripService } from '../../services/tripService';

const ExpenseForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          vehicleId: initialData.vehicleId || '',
          category: initialData.category || '',
          amount: initialData.amount || '',
          date: initialData.date || new Date().toISOString().split('T')[0],
          description: initialData.description || '',
          tripId: initialData.tripId || '',
        }
      : {
          vehicleId: '',
          category: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          description: '',
          tripId: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(initialData?.receiptUrl || '');
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([vehicleService.getAll(), tripService.getAll()])
      .then(([v, t]) => {
        setVehicles(v.data.data || []);
        setTrips(t.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const validate = () => {
    const err = {};
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.category) err.category = 'Category is required';
    if (!form.amount || form.amount <= 0) err.amount = 'Valid amount is required';
    if (!form.date) err.date = 'Date is required';
    if (!form.description?.trim()) err.description = 'Description is required';
    return err;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { alert('File size must be less than 5MB'); return; }
      setReceiptFile(file);
      try { setReceiptPreview(URL.createObjectURL(file)); } catch { setReceiptPreview(file.name); }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err);
      return;
    }
    onSubmit({ ...form, receipt: receiptFile });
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
        label="Category"
        name="category"
        select
        value={form.category}
        onChange={handleChange}
        error={!!errors.category}
        helperText={errors.category}
        fullWidth
      >
        <MenuItem value="fuel">⛽ Fuel</MenuItem>
        <MenuItem value="maintenance">🔧 Maintenance</MenuItem>
        <MenuItem value="insurance">📋 Insurance</MenuItem>
        <MenuItem value="toll">🛣️ Toll</MenuItem>
        <MenuItem value="parking">🅿️ Parking</MenuItem>
        <MenuItem value="other">📌 Other</MenuItem>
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
        label="Date"
        name="date"
        type="date"
        value={form.date}
        onChange={handleChange}
        error={!!errors.date}
        helperText={errors.date}
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        label="Description"
        name="description"
        value={form.description}
        onChange={handleChange}
        error={!!errors.description}
        helperText={errors.description}
        fullWidth
        multiline
        rows={2}
      />
      <TextField
        label="Trip (Optional)"
        name="tripId"
        select
        value={form.tripId}
        onChange={handleChange}
        fullWidth
      >
        <MenuItem value="">— None —</MenuItem>
        {trips.map(t => (
          <MenuItem key={t.id} value={t.id}>
            Trip #{t.id}
          </MenuItem>
        ))}
      </TextField>
      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
          Receipt (Image or PDF)
        </Typography>
        <Box
          sx={{
            border: '2px dashed var(--vc2-border)',
            borderRadius: 2,
            p: 2,
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': { bgcolor: 'rgba(26, 58, 107, 0.02)' },
          }}
          component="label"
        >
          <CloudUploadIcon sx={{ fontSize: 32, color: 'var(--vc2-navy)', mb: 1 }} />
          <Typography variant="body2">
            {receiptPreview ? `✓ ${receiptFile?.name || 'File selected'}` : 'Click to upload receipt'}
          </Typography>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </Box>
      </Box>

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} Expense
        </Button>
        <Button onClick={onCancel} variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Box>
  );
};
export default ExpenseForm;
