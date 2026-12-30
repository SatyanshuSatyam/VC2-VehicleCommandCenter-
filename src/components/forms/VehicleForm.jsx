import { useState } from 'react';
import { Box, TextField, Button, Stack, MenuItem, Alert, FormControlLabel, Checkbox, Typography } from '@mui/material';
import { getOdometerWarnings } from '../../utils/odometer';

const toDateValue = (value) => (value ? String(value).slice(0, 10) : '');

const VehicleForm = ({ initialData = null, onSubmit, onCancel }) => {
  const [form, setForm] = useState(initialData ? {
    registrationNumber: initialData.registrationNumber || '',
    model: initialData.model || '',
    year: initialData.year || new Date().getFullYear(),
    color: initialData.color || '',
    seatingCapacity: initialData.seatingCapacity || 7,
    fuelType: initialData.fuelType || 'diesel',
    purchaseDate: initialData.purchaseDate || new Date().toISOString().split('T')[0],
    purchasePrice: initialData.purchasePrice || '',
    currentOdometer: initialData.currentOdometer || 0,
    status: initialData.status || 'available',
    insuranceExpiry: toDateValue(initialData.insuranceExpiry),
    pucExpiry: toDateValue(initialData.pucExpiry),
    fitnessExpiry: toDateValue(initialData.fitnessExpiry),
    permitExpiry: toDateValue(initialData.permitExpiry),
    hasEmi: !!initialData.hasEmi,
    emiLoanAmount: initialData.emiLoanAmount || '',
    emiInterestRate: initialData.emiInterestRate || '',
    emiTenureMonths: initialData.emiTenureMonths || '',
    emiStartDate: initialData.emiStartDate || '',
    notes: initialData.notes || '',
  } : {
    registrationNumber: '', model: '', year: new Date().getFullYear(), color:'', seatingCapacity:7, fuelType:'diesel', purchaseDate:new Date().toISOString().split('T')[0], purchasePrice:'', currentOdometer:0, status:'available', insuranceExpiry:'', pucExpiry:'', fitnessExpiry:'', permitExpiry:'', hasEmi:false, emiLoanAmount:'', emiInterestRate:'', emiTenureMonths:'', emiStartDate:'', notes:'',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.registrationNumber?.trim()) e.registrationNumber = 'Registration number is required';
    if (!form.model?.trim()) e.model = 'Model is required';
    if (!form.year) e.year = 'Year is required';
    if (!form.purchaseDate) e.purchaseDate = 'Purchase date is required';
    if (!form.purchasePrice || parseFloat(form.purchasePrice) <= 0) e.purchasePrice = 'Valid purchase price is required';
    if (form.hasEmi) {
      if (!form.emiLoanAmount) e.emiLoanAmount = 'EMI loan amount is required';
      if (!form.emiInterestRate) e.emiInterestRate = 'EMI interest rate is required';
      if (!form.emiTenureMonths) e.emiTenureMonths = 'EMI tenure is required';
      if (!form.emiStartDate) e.emiStartDate = 'EMI start date is required';
    }
    return e;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = validate();
    if (Object.keys(err).length > 0) {
      setErrors(err); return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        insuranceExpiry: form.insuranceExpiry || null,
        pucExpiry: form.pucExpiry || null,
        fitnessExpiry: form.fitnessExpiry || null,
        permitExpiry: form.permitExpiry || null,
      });
    } finally { setSubmitting(false); }
  };

  const odometerWarnings = initialData
    ? getOdometerWarnings(form.currentOdometer, initialData.currentOdometer, 'Vehicle odometer')
    : [];

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p:3, display:'flex', flexDirection:'column', gap:2 }}>
      {Object.keys(errors).length > 0 && <Alert severity="error">Please fix the errors below</Alert>}
      {odometerWarnings.map((w, idx) => <Alert key={idx} severity="warning">{w}</Alert>)}
      <TextField label="Registration Number" name="registrationNumber" value={form.registrationNumber} onChange={handleChange} error={!!errors.registrationNumber} helperText={errors.registrationNumber} fullWidth />
      <TextField label="Model" name="model" value={form.model} onChange={handleChange} error={!!errors.model} helperText={errors.model} fullWidth />
      <TextField label="Year" name="year" type="number" value={form.year} onChange={handleChange} error={!!errors.year} helperText={errors.year} fullWidth />
      <TextField label="Color" name="color" value={form.color} onChange={handleChange} fullWidth />
      <TextField label="Seating Capacity" name="seatingCapacity" type="number" value={form.seatingCapacity} onChange={handleChange} fullWidth />
      <TextField label="Fuel Type" name="fuelType" select value={form.fuelType} onChange={handleChange} fullWidth>
        <MenuItem value="petrol">Petrol</MenuItem>
        <MenuItem value="diesel">Diesel</MenuItem>
        <MenuItem value="hybrid">Hybrid</MenuItem>
        <MenuItem value="electric">Electric</MenuItem>
      </TextField>
      <TextField label="Purchase Date" name="purchaseDate" type="date" value={form.purchaseDate} onChange={handleChange} error={!!errors.purchaseDate} helperText={errors.purchaseDate} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
      <TextField label="Purchase Price" name="purchasePrice" type="number" value={form.purchasePrice} onChange={handleChange} error={!!errors.purchasePrice} helperText={errors.purchasePrice} fullWidth />
      <TextField label="Current Odometer" name="currentOdometer" type="number" value={form.currentOdometer} onChange={handleChange} fullWidth />
      <TextField label="Status" name="status" select value={form.status} onChange={handleChange} fullWidth>
        <MenuItem value="available">Available</MenuItem>
        <MenuItem value="rented">Rented</MenuItem>
        <MenuItem value="maintenance">Maintenance</MenuItem>
      </TextField>
      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'var(--vc2-navy)', mt: 1 }}>
        Document Expiry Dates
      </Typography>
      <Stack direction="row" gap={2}>
        <TextField label="Insurance Expiry" name="insuranceExpiry" type="date" value={form.insuranceExpiry} onChange={handleChange} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="PUC Expiry" name="pucExpiry" type="date" value={form.pucExpiry} onChange={handleChange} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>
      <Stack direction="row" gap={2}>
        <TextField label="Fitness Expiry" name="fitnessExpiry" type="date" value={form.fitnessExpiry} onChange={handleChange} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Permit Expiry" name="permitExpiry" type="date" value={form.permitExpiry} onChange={handleChange} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>
      <FormControlLabel control={<Checkbox name="hasEmi" checked={form.hasEmi} onChange={handleChange} />} label="Has EMI" />
      {form.hasEmi && (
        <>
          <TextField label="EMI Loan Amount" name="emiLoanAmount" type="number" value={form.emiLoanAmount} onChange={handleChange} error={!!errors.emiLoanAmount} helperText={errors.emiLoanAmount} fullWidth />
          <TextField label="EMI Interest Rate (%)" name="emiInterestRate" type="number" value={form.emiInterestRate} onChange={handleChange} error={!!errors.emiInterestRate} helperText={errors.emiInterestRate} fullWidth />
          <TextField label="EMI Tenure (months)" name="emiTenureMonths" type="number" value={form.emiTenureMonths} onChange={handleChange} error={!!errors.emiTenureMonths} helperText={errors.emiTenureMonths} fullWidth />
          <TextField label="EMI Start Date" name="emiStartDate" type="date" value={form.emiStartDate} onChange={handleChange} error={!!errors.emiStartDate} helperText={errors.emiStartDate} fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        </>
      )}
      <TextField label="Notes" name="notes" value={form.notes} onChange={handleChange} fullWidth multiline rows={3} />
      <Stack direction="row" gap={1} sx={{ mt:2 }}>
        <Button type="submit" variant="contained" disabled={submitting} sx={{ bgcolor:'var(--vc2-navy)' }}>{submitting ? 'Saving...' : (initialData ? 'Update' : 'Add') }</Button>
        <Button onClick={onCancel} variant="outlined">Cancel</Button>
      </Stack>
    </Box>
  );
};

export default VehicleForm;
