import { useState, useEffect, useMemo } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, CircularProgress, Typography, Link } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { vehicleService } from '../../services/vehicleService';
import { tripService } from '../../services/tripService';
import { assetUrl } from '../../utils/formatters';
import { EXPENSE_CATEGORIES } from '../../utils/constants';

const today = () => new Date().toISOString().slice(0, 10);
const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const ExpenseForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(
    initialData
      ? {
          vehicleId: initialData.vehicleId || '',
          tripId: initialData.tripId || '',
          category: initialData.category || '',
          amount: initialData.amount ?? '',
          fuelLitres: initialData.fuelLitres ?? '',
          fuelPricePerLitre: initialData.fuelPricePerLitre ?? '',
          date: toDateValue(initialData.date) || today(),
          description: initialData.description || '',
          vendor: initialData.vendor || '',
          invoiceNumber: initialData.invoiceNumber || '',
        }
      : {
          vehicleId: '',
          tripId: '',
          category: '',
          amount: '',
          fuelLitres: '',
          fuelPricePerLitre: '',
          date: today(),
          description: '',
          vendor: '',
          invoiceNumber: '',
        }
  );
  const [errors, setErrors] = useState({});
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(initialData?.receiptUrl ? assetUrl(initialData.receiptUrl) : '');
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

  const vehicleTrips = useMemo(
    () => trips.filter((t) => !form.vehicleId || String(t.booking?.vehicleId) === String(form.vehicleId)),
    [trips, form.vehicleId]
  );

  const validate = () => {
    const err = {};
    if (!form.vehicleId) err.vehicleId = 'Vehicle is required';
    if (!form.category) err.category = 'Category is required';
    if (!form.amount || parseFloat(form.amount) <= 0) err.amount = 'Enter a valid amount';
    if (!form.date) err.date = 'Date is required';
    if (!form.description?.trim()) err.description = 'Description is required';
    return err;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'fuelLitres' || name === 'fuelPricePerLitre') {
        const litres = parseFloat(name === 'fuelLitres' ? value : next.fuelLitres);
        const price = parseFloat(name === 'fuelPricePerLitre' ? value : next.fuelPricePerLitre);
        if (litres > 0 && price > 0) next.amount = +(litres * price).toFixed(2);
      }
      return next;
    });
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, receipt: 'File must be under 5MB' }));
      e.target.value = '';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      setErrors((p) => ({ ...p, receipt: 'Only JPG, PNG, WEBP or PDF files are allowed' }));
      e.target.value = '';
      return;
    }
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
    setErrors((p) => ({ ...p, receipt: '' }));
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
      tripId: form.tripId ? Number(form.tripId) : null,
      amount: parseFloat(form.amount),
      fuelLitres: form.category === 'fuel' && form.fuelLitres ? parseFloat(form.fuelLitres) : null,
      fuelPricePerLitre: form.category === 'fuel' && form.fuelPricePerLitre ? parseFloat(form.fuelPricePerLitre) : null,
      receipt: receiptFile,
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

      <TextField label="Category" name="category" select value={form.category} onChange={handleChange}
        error={!!errors.category} helperText={errors.category} fullWidth>
        {EXPENSE_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
      </TextField>

      <TextField label="Amount (₹)" name="amount" type="number" value={form.amount}
        onChange={handleChange} error={!!errors.amount} helperText={errors.amount} fullWidth />

      {form.category === 'fuel' && (
        <Stack direction="row" gap={2}>
          <TextField label="Litres" name="fuelLitres" type="number" value={form.fuelLitres}
            onChange={handleChange} fullWidth />
          <TextField label="Price / Litre (₹)" name="fuelPricePerLitre" type="number" value={form.fuelPricePerLitre}
            onChange={handleChange} fullWidth />
        </Stack>
      )}

      <TextField label="Date" name="date" type="date" value={form.date}
        onChange={handleChange} error={!!errors.date} helperText={errors.date}
        fullWidth slotProps={{ inputLabel: { shrink: true } }} />

      <TextField label="Description" name="description" value={form.description}
        onChange={handleChange} error={!!errors.description} helperText={errors.description} fullWidth multiline rows={2} />

      <Stack direction="row" gap={2}>
        <TextField label="Vendor" name="vendor" value={form.vendor} onChange={handleChange} fullWidth />
        <TextField label="Invoice Number" name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} fullWidth />
      </Stack>

      <TextField label="Trip (optional)" name="tripId" select value={form.tripId} onChange={handleChange} fullWidth>
        <MenuItem value="">— None —</MenuItem>
        {vehicleTrips.map((t) => (
          <MenuItem key={t.id} value={t.id}>
            {t.tripNumber || `#${t.id}`} — {t.journeyFrom || '—'} → {t.journeyTo || '—'}
          </MenuItem>
        ))}
      </TextField>

      <Box>
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>Receipt (Image or PDF, max 5MB)</Typography>
        <Box
          component="label"
          sx={{
            display: 'block',
            border: '2px dashed var(--vc2-border)',
            borderRadius: 2,
            p: 2,
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': { bgcolor: 'rgba(26, 58, 107, 0.02)' },
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 32, color: 'var(--vc2-navy)', mb: 1 }} />
          <Typography variant="body2">
            {receiptFile?.name || (receiptPreview ? '✓ Receipt attached — click to replace' : 'Click to upload receipt')}
          </Typography>
          <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleFileChange} style={{ display: 'none' }} />
        </Box>
        {errors.receipt && <Typography color="error" variant="caption">{errors.receipt}</Typography>}
        {receiptPreview && (
          <Link href={receiptPreview} target="_blank" rel="noreferrer" variant="caption" sx={{ display: 'inline-block', mt: 1 }}>
            View current receipt
          </Link>
        )}
      </Box>

      <Stack direction="row" gap={1} sx={{ mt: 2 }}>
        <Button type="submit" variant="contained" sx={{ bgcolor: 'var(--vc2-navy)' }}>
          {initialData ? 'Update' : 'Add'} Expense
        </Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default ExpenseForm;
