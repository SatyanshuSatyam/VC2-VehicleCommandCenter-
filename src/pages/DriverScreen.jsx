import { useEffect, useMemo, useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography, CircularProgress,
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import toast from 'react-hot-toast';
import { bookingService } from '../services/bookingService';
import { tripService } from '../services/tripService';
import { vehicleService } from '../services/vehicleService';
import { expenseService } from '../services/expenseService';
import { formatDateTime, formatKm, toDateTimeInput } from '../utils/formatters';

const LANG_KEY = 'vc2_driver_lang';
const FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const today = () => new Date().toISOString().slice(0, 10);

const CATEGORY_LABELS = {
  en: { fuel: 'Fuel', servicing: 'Servicing', repair: 'Repair', insurance: 'Insurance', tyre: 'Tyre', 'driver-payment': 'Driver Payment', emi: 'EMI', other: 'Other' },
  hi: { fuel: 'ईंधन', servicing: 'सर्विसिंग', repair: 'मरम्मत', insurance: 'बीमा', tyre: 'टायर', 'driver-payment': 'ड्राइवर भुगतान', emi: 'ईएमआई', other: 'अन्य' },
  gu: { fuel: 'ઇંધણ', servicing: 'સર્વિસિંગ', repair: 'મરામત', insurance: 'વીમો', tyre: 'ટાયર', 'driver-payment': 'ડ્રાઇવર ચુકવણી', emi: 'ઈએમઆઈ', other: 'અન્ય' },
};

const TEXT = {
  en: {
    title: 'Driver Screen',
    subtitle: 'Start trip, end trip and upload bills — simple, large buttons',
    startTrip: 'Start Trip',
    endTrip: 'End Trip',
    uploadBill: 'Upload Bill',
    startDesc: 'Choose an active booking and enter start odometer',
    endDesc: 'Enter the final odometer of the ongoing trip',
    billDesc: 'Upload a fuel or expense bill',
    ongoingTitle: 'Ongoing Trips',
    noOngoing: 'No ongoing trips',
    selectBooking: 'Select Booking',
    startOdometer: 'Start Odometer (km)',
    journeyFrom: 'Journey From',
    journeyTo: 'Journey To',
    notesOptional: 'Notes (optional)',
    endOdometer: 'End Odometer (km)',
    submitStart: 'Start Trip',
    submitEnd: 'End Trip',
    submitBill: 'Upload Bill',
    cancel: 'Cancel',
    vehicle: 'Vehicle',
    category: 'Category',
    amount: 'Amount (₹)',
    date: 'Date',
    description: 'Description',
    billFile: 'Bill Photo / PDF (max 5MB)',
    chooseFile: 'Choose file',
    successStart: 'Trip started successfully.',
    successEnd: 'Trip completed successfully.',
    successBill: 'Bill uploaded successfully.',
    errorPickBooking: 'Please select a booking.',
    errorStartOdo: 'Please enter a valid start odometer.',
    errorPickTrip: 'Please select an ongoing trip.',
    errorEndOdoHigher: 'End odometer must be greater than the start odometer.',
    errorVehicle: 'Please select a vehicle.',
    errorCategory: 'Please select a category.',
    errorAmount: 'Please enter a valid amount.',
    errorDate: 'Please enter a date.',
    errorDescription: 'Please enter a description.',
    errorFile: 'Only JPG, PNG, WEBP or PDF files up to 5MB are allowed.',
    warningTitle: 'Please check',
  },
  hi: {
    title: 'ड्राइवर स्क्रीन',
    subtitle: 'यात्रा शुरू करें, यात्रा समाप्त करें और बिल अपलोड करें',
    startTrip: 'यात्रा शुरू करें',
    endTrip: 'यात्रा समाप्त करें',
    uploadBill: 'बिल अपलोड करें',
    startDesc: 'सक्रिय बुकिंग चुनें और शुरुआती ओडोमीटर दर्ज करें',
    endDesc: 'चालू यात्रा का अंतिम ओडोमीटर दर्ज करें',
    billDesc: 'ईंधन या खर्च का बिल अपलोड करें',
    ongoingTitle: 'चालू यात्राएँ',
    noOngoing: 'कोई चालू यात्रा नहीं',
    selectBooking: 'बुकिंग चुनें',
    startOdometer: 'शुरुआती ओडोमीटर (किमी)',
    journeyFrom: 'यात्रा कहाँ से',
    journeyTo: 'यात्रा कहाँ तक',
    notesOptional: 'नोट्स (वैकल्पिक)',
    endOdometer: 'अंतिम ओडोमीटर (किमी)',
    submitStart: 'यात्रा शुरू करें',
    submitEnd: 'यात्रा समाप्त करें',
    submitBill: 'बिल अपलोड करें',
    cancel: 'रद्द करें',
    vehicle: 'वाहन',
    category: 'श्रेणी',
    amount: 'राशि (₹)',
    date: 'तारीख',
    description: 'विवरण',
    billFile: 'बिल की फोटो / PDF (अधिकतम 5MB)',
    chooseFile: 'फ़ाइल चुनें',
    successStart: 'यात्रा सफलतापूर्वक शुरू हुई।',
    successEnd: 'यात्रा सफलतापूर्वक समाप्त हुई।',
    successBill: 'बिल सफलतापूर्वक अपलोड हुआ।',
    errorPickBooking: 'कृपया बुकिंग चुनें।',
    errorStartOdo: 'कृपया सही शुरुआती ओडोमीटर दर्ज करें।',
    errorPickTrip: 'कृपया चालू यात्रा चुनें।',
    errorEndOdoHigher: 'अंतिम ओडोमीटर शुरुआती ओडोमीटर से अधिक होना चाहिए।',
    errorVehicle: 'कृपया वाहन चुनें।',
    errorCategory: 'कृपया श्रेणी चुनें।',
    errorAmount: 'कृपया सही राशि दर्ज करें।',
    errorDate: 'कृपया तारीख दर्ज करें।',
    errorDescription: 'कृपया विवरण दर्ज करें।',
    errorFile: 'केवल JPG, PNG, WEBP या PDF फ़ाइलें (5MB तक) मान्य हैं।',
    warningTitle: 'कृपया ध्यान दें',
  },
  gu: {
    title: 'ડ્રાઇવર સ્ક્રીન',
    subtitle: 'ટ્રિપ શરૂ કરો, ટ્રિપ પૂરી કરો અને બિલ અપલોડ કરો',
    startTrip: 'ટ્રિપ શરૂ કરો',
    endTrip: 'ટ્રિપ પૂરી કરો',
    uploadBill: 'બિલ અપલોડ કરો',
    startDesc: 'સક્રિય બુકિંગ પસંદ કરો અને શરૂઆતનું ઓડોમીટર દાખલ કરો',
    endDesc: 'ચાલુ ટ્રિપનું અંતિમ ઓડોમીટર દાખલ કરો',
    billDesc: 'ઇંધણ અથવા ખર્ચનું બિલ અપલોડ કરો',
    ongoingTitle: 'ચાલુ ટ્રિપ્સ',
    noOngoing: 'કોઈ ચાલુ ટ્રિપ નથી',
    selectBooking: 'બુકિંગ પસંદ કરો',
    startOdometer: 'શરૂઆતનું ઓડોમીટર (કિમી)',
    journeyFrom: 'ટ્રિપ ક્યાંથી',
    journeyTo: 'ટ્રિપ ક્યાં સુધી',
    notesOptional: 'નોંધ (વૈકલ્પિક)',
    endOdometer: 'અંતિમ ઓડોમીટર (કિમી)',
    submitStart: 'ટ્રિપ શરૂ કરો',
    submitEnd: 'ટ્રિપ પૂરી કરો',
    submitBill: 'બિલ અપલોડ કરો',
    cancel: 'રદ કરો',
    vehicle: 'વાહન',
    category: 'શ્રેણી',
    amount: 'રકમ (₹)',
    date: 'તારીખ',
    description: 'વિગત',
    billFile: 'બિલનો ફોટો / PDF (વધુમાં વધુ 5MB)',
    chooseFile: 'ફાઇલ પસંદ કરો',
    successStart: 'ટ્રિપ સફળતાપૂર્વક શરૂ થઈ।',
    successEnd: 'ટ્રિપ સફળતાપૂર્વક પૂરી થઈ।',
    successBill: 'બિલ સફળતાપૂર્વક અપલોડ થયું।',
    errorPickBooking: 'કૃપા કરીને બુકિંગ પસંદ કરો.',
    errorStartOdo: 'કૃપા કરીને સાચું શરૂઆતનું ઓડોમીટર દાખલ કરો.',
    errorPickTrip: 'કૃપા કરીને ચાલુ ટ્રિપ પસંદ કરો.',
    errorEndOdoHigher: 'અંતિમ ઓડોમીટર શરૂઆતના ઓડોમીટર કરતાં વધુ હોવું જોઈએ.',
    errorVehicle: 'કૃપા કરીને વાહન પસંદ કરો.',
    errorCategory: 'કૃપા કરીને શ્રેણી પસંદ કરો.',
    errorAmount: 'કૃપા કરીને સાચી રકમ દાખલ કરો.',
    errorDate: 'કૃપા કરીને તારીખ દાખલ કરો.',
    errorDescription: 'કૃપા કરીને વિગત દાખલ કરો.',
    errorFile: 'ફક્ત JPG, PNG, WEBP અથવા PDF ફાઇલો (5MB સુધી) માન્ય છે.',
    warningTitle: 'કૃપા કરીને ધ્યાન આપો',
  },
};

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'gu', label: 'ગુજરાતી' },
];

const readStoredLang = () => {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    return TEXT[stored] ? stored : 'en';
  } catch {
    return 'en';
  }
};

const DriverScreen = () => {
  const [lang, setLang] = useState(readStoredLang);
  const t = TEXT[lang] || TEXT.en;
  const categoryLabels = CATEGORY_LABELS[lang] || CATEGORY_LABELS.en;

  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [action, setAction] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [warnings, setWarnings] = useState([]);

  const [startForm, setStartForm] = useState({ bookingId: '', startOdometer: '', journeyFrom: '', journeyTo: '' });
  const [endForm, setEndForm] = useState({ tripId: '', endOdometer: '', notes: '' });
  const [billForm, setBillForm] = useState({ vehicleId: '', category: 'fuel', amount: '', date: today(), description: '' });
  const [receiptFile, setReceiptFile] = useState(null);

  const loadData = async () => {
    try {
      const [b, tr, v] = await Promise.all([
        bookingService.getAll({ status: 'active' }),
        tripService.getAll(),
        vehicleService.getAll(),
      ]);
      setBookings(b.data.data || []);
      setTrips(tr.data.data || []);
      setVehicles(v.data.data || []);
      setLoadError('');
    } catch (err) {
      console.error(err);
      setLoadError('Could not load data. Please check the connection and refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const ongoingTrips = useMemo(() => trips.filter((tr) => tr.status === 'ongoing'), [trips]);
  const ongoingBookingIds = useMemo(() => new Set(ongoingTrips.map((tr) => String(tr.bookingId))), [ongoingTrips]);
  const startableBookings = useMemo(
    () => bookings.filter((b) => b.status === 'active' && !ongoingBookingIds.has(String(b.id))),
    [bookings, ongoingBookingIds]
  );

  const changeLang = (code) => {
    setLang(code);
    try { localStorage.setItem(LANG_KEY, code); } catch { /* ignore */ }
  };

  const openAction = (next) => {
    setFormError('');
    setNotice('');
    setWarnings([]);
    if (next === 'start') {
      setStartForm({ bookingId: '', startOdometer: '', journeyFrom: '', journeyTo: '' });
    } else if (next === 'end') {
      setEndForm({
        tripId: ongoingTrips[0]?.id || '',
        endOdometer: '',
        notes: '',
      });
    } else if (next === 'bill') {
      setBillForm({ vehicleId: '', category: 'fuel', amount: '', date: today(), description: '' });
      setReceiptFile(null);
    }
    setAction(next);
  };

  const handleStartBookingChange = (e) => {
    const bookingId = e.target.value;
    const booking = bookings.find((b) => String(b.id) === String(bookingId));
    setStartForm((prev) => ({
      ...prev,
      bookingId,
      startOdometer: booking?.vehicle?.currentOdometer !== undefined && booking?.vehicle?.currentOdometer !== null
        ? String(booking.vehicle.currentOdometer)
        : prev.startOdometer,
    }));
  };

  const submitStart = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!startForm.bookingId) { setFormError(t.errorPickBooking); return; }
    const startOdo = parseFloat(startForm.startOdometer);
    if (!startForm.startOdometer || !Number.isFinite(startOdo) || startOdo < 0) { setFormError(t.errorStartOdo); return; }
    setSubmitting(true);
    setFormError('');
    try {
      const res = await tripService.create({
        bookingId: Number(startForm.bookingId),
        driverId: null,
        startDateTime: toDateTimeInput(new Date()),
        startOdometer: startOdo,
        journeyFrom: startForm.journeyFrom,
        journeyTo: startForm.journeyTo,
      });
      setWarnings(res.data.warnings || []);
      setNotice(t.successStart);
      setAction(null);
      toast.success(t.successStart);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to start trip');
    } finally {
      setSubmitting(false);
    }
  };

  const submitEnd = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const trip = ongoingTrips.find((tr) => String(tr.id) === String(endForm.tripId));
    if (!trip) { setFormError(t.errorPickTrip); return; }
    const endOdo = parseFloat(endForm.endOdometer);
    if (!endForm.endOdometer || !Number.isFinite(endOdo) || endOdo <= parseFloat(trip.startOdometer || 0)) {
      setFormError(t.errorEndOdoHigher);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const res = await tripService.complete(trip.id, {
        endDateTime: toDateTimeInput(new Date()),
        endOdometer: endOdo,
        notes: endForm.notes,
      });
      setWarnings(res.data.warnings || []);
      setNotice(t.successEnd);
      setAction(null);
      toast.success(t.successEnd);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to complete trip');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBillFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) { setReceiptFile(null); return; }
    if (file.size > 5 * 1024 * 1024 || !FILE_TYPES.includes(file.type)) {
      setFormError(t.errorFile);
      setReceiptFile(null);
      e.target.value = '';
      return;
    }
    setFormError('');
    setReceiptFile(file);
  };

  const submitBill = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!billForm.vehicleId) { setFormError(t.errorVehicle); return; }
    if (!billForm.category) { setFormError(t.errorCategory); return; }
    const amount = parseFloat(billForm.amount);
    if (!billForm.amount || !Number.isFinite(amount) || amount <= 0) { setFormError(t.errorAmount); return; }
    if (!billForm.date) { setFormError(t.errorDate); return; }
    if (!billForm.description.trim()) { setFormError(t.errorDescription); return; }
    setSubmitting(true);
    setFormError('');
    try {
      await expenseService.create({
        vehicleId: Number(billForm.vehicleId),
        category: billForm.category,
        amount,
        date: billForm.date,
        description: billForm.description.trim(),
        vendor: '',
        invoiceNumber: '',
        fuelLitres: null,
        fuelPricePerLitre: null,
        receipt: receiptFile,
      });
      setNotice(t.successBill);
      setAction(null);
      toast.success(t.successBill);
      await loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to upload bill');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>;
  }

  const bigCardSx = {
    minHeight: 170,
    borderRadius: 3,
    border: '2px solid var(--vc2-border)',
    bgcolor: 'var(--vc2-surface)',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1.5,
    p: 2.5,
    textAlign: 'center',
    transition: 'transform .12s ease, box-shadow .12s ease, border-color .12s ease',
    '&:hover': { borderColor: 'var(--vc2-navy)', boxShadow: 3 },
    '&:active': { transform: 'scale(0.98)' },
  };
  const bigFieldProps = { fullWidth: true, size: 'medium' };
  const bigSubmitSx = { minHeight: 56, fontSize: 18, fontWeight: 700, bgcolor: 'var(--vc2-navy)' };

  return (
    <Box sx={{ maxWidth: 980, mx: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 28, color: 'var(--vc2-navy)', lineHeight: 1.1 }}>
            {t.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">{t.subtitle}</Typography>
        </Box>
        <Stack direction="row" gap={1} sx={{ flexWrap: 'wrap' }}>
          {LANGUAGES.map((item) => (
            <Button
              key={item.code}
              variant={lang === item.code ? 'contained' : 'outlined'}
              onClick={() => changeLang(item.code)}
              sx={{ minHeight: 44, px: 2, fontWeight: 700, bgcolor: lang === item.code ? 'var(--vc2-navy)' : undefined }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      </Box>

      {loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
      {warnings.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setWarnings([])}>
          <strong>{t.warningTitle}</strong>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            {warnings.map((w, idx) => <li key={idx}>{w}</li>)}
          </Box>
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 2.5, mb: 3 }}>
        <Box component="button" type="button" onClick={() => openAction('start')} sx={bigCardSx}>
          <PlayArrowIcon sx={{ fontSize: 52, color: '#2e7d32' }} />
          <Typography sx={{ fontSize: 21, fontWeight: 700, color: 'var(--vc2-navy)' }}>{t.startTrip}</Typography>
          <Typography variant="caption" color="text.secondary">{t.startDesc}</Typography>
        </Box>
        <Box component="button" type="button" onClick={() => openAction('end')} sx={bigCardSx}>
          <StopIcon sx={{ fontSize: 52, color: '#e63946' }} />
          <Typography sx={{ fontSize: 21, fontWeight: 700, color: 'var(--vc2-navy)' }}>{t.endTrip}</Typography>
          <Typography variant="caption" color="text.secondary">{t.endDesc}</Typography>
        </Box>
        <Box component="button" type="button" onClick={() => openAction('bill')} sx={bigCardSx}>
          <CloudUploadIcon sx={{ fontSize: 52, color: 'var(--vc2-navy)' }} />
          <Typography sx={{ fontSize: 21, fontWeight: 700, color: 'var(--vc2-navy)' }}>{t.uploadBill}</Typography>
          <Typography variant="caption" color="text.secondary">{t.billDesc}</Typography>
        </Box>
      </Box>

      <Box sx={{ border: '1px solid var(--vc2-border)', borderRadius: 2, p: 2, bgcolor: 'var(--vc2-surface)' }}>
        <Typography sx={{ fontWeight: 700, mb: 1.5, color: 'var(--vc2-navy)' }}>
          {t.ongoingTitle} ({ongoingTrips.length})
        </Typography>
        {ongoingTrips.length === 0 ? (
          <Typography variant="body2" color="text.secondary">{t.noOngoing}</Typography>
        ) : (
          <Stack gap={1.5}>
            {ongoingTrips.map((trip) => (
              <Box key={trip.id} sx={{ border: '1px solid var(--vc2-border)', borderRadius: 2, p: 1.5, display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                <Box>
                  <Typography fontWeight={700}>
                    {trip.tripNumber || `#${trip.id}`} — {trip.booking?.vehicle?.registrationNumber || '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {trip.journeyFrom || '—'} → {trip.journeyTo || '—'} · {trip.booking?.client?.name || '—'}
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography variant="body2">{formatKm(trip.startOdometer)}</Typography>
                  <Typography variant="caption" color="text.secondary">{formatDateTime(trip.startDateTime)}</Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Box>

      <Dialog open={action === 'start'} onClose={() => setAction(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 22 }}>{t.startTrip}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={submitStart} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField {...bigFieldProps} select label={t.selectBooking} value={startForm.bookingId} onChange={handleStartBookingChange}>
              <MenuItem value="">—</MenuItem>
              {startableBookings.map((b) => (
                <MenuItem key={b.id} value={b.id}>
                  #{b.bookingNumber} — {b.vehicle?.registrationNumber || ''} — {b.client?.name || ''}
                </MenuItem>
              ))}
            </TextField>
            <TextField {...bigFieldProps} label={t.startOdometer} type="number" value={startForm.startOdometer}
              onChange={(e) => setStartForm((p) => ({ ...p, startOdometer: e.target.value }))} />
            <Stack direction="row" gap={2}>
              <TextField {...bigFieldProps} label={t.journeyFrom} value={startForm.journeyFrom}
                onChange={(e) => setStartForm((p) => ({ ...p, journeyFrom: e.target.value }))} />
              <TextField {...bigFieldProps} label={t.journeyTo} value={startForm.journeyTo}
                onChange={(e) => setStartForm((p) => ({ ...p, journeyTo: e.target.value }))} />
            </Stack>
            <Stack direction="row" gap={1.5} sx={{ mt: 1 }}>
              <Button type="submit" variant="contained" disabled={submitting} sx={{ ...bigSubmitSx, flex: 1 }}>
                {t.submitStart}
              </Button>
              <Button variant="outlined" onClick={() => setAction(null)} sx={{ minHeight: 56, fontSize: 16 }}>
                {t.cancel}
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog open={action === 'end'} onClose={() => setAction(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 22 }}>{t.endTrip}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={submitEnd} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            {ongoingTrips.length === 0 ? (
              <Alert severity="info">{t.noOngoing}</Alert>
            ) : (
              <>
                <TextField {...bigFieldProps} select label={t.ongoingTitle} value={endForm.tripId}
                  onChange={(e) => setEndForm((p) => ({ ...p, tripId: e.target.value }))}>
                  {ongoingTrips.map((trip) => (
                    <MenuItem key={trip.id} value={trip.id}>
                      {trip.tripNumber || `#${trip.id}`} — {trip.booking?.vehicle?.registrationNumber || ''} — {formatKm(trip.startOdometer)}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField {...bigFieldProps} label={t.endOdometer} type="number" value={endForm.endOdometer}
                  onChange={(e) => setEndForm((p) => ({ ...p, endOdometer: e.target.value }))} />
                <TextField {...bigFieldProps} label={t.notesOptional} value={endForm.notes}
                  onChange={(e) => setEndForm((p) => ({ ...p, notes: e.target.value }))} multiline rows={2} />
              </>
            )}
            <Stack direction="row" gap={1.5} sx={{ mt: 1 }}>
              <Button type="submit" variant="contained" disabled={submitting || ongoingTrips.length === 0} sx={{ ...bigSubmitSx, flex: 1 }}>
                {t.submitEnd}
              </Button>
              <Button variant="outlined" onClick={() => setAction(null)} sx={{ minHeight: 56, fontSize: 16 }}>
                {t.cancel}
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog open={action === 'bill'} onClose={() => setAction(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 22 }}>{t.uploadBill}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={submitBill} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField {...bigFieldProps} select label={t.vehicle} value={billForm.vehicleId}
              onChange={(e) => setBillForm((p) => ({ ...p, vehicleId: e.target.value }))}>
              <MenuItem value="">—</MenuItem>
              {vehicles.map((v) => (
                <MenuItem key={v.id} value={v.id}>{v.registrationNumber} — {v.model}</MenuItem>
              ))}
            </TextField>
            <TextField {...bigFieldProps} select label={t.category} value={billForm.category}
              onChange={(e) => setBillForm((p) => ({ ...p, category: e.target.value }))}>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </TextField>
            <Stack direction="row" gap={2}>
              <TextField {...bigFieldProps} label={t.amount} type="number" value={billForm.amount}
                onChange={(e) => setBillForm((p) => ({ ...p, amount: e.target.value }))} />
              <TextField {...bigFieldProps} label={t.date} type="date" value={billForm.date}
                onChange={(e) => setBillForm((p) => ({ ...p, date: e.target.value }))}
                slotProps={{ inputLabel: { shrink: true } }} />
            </Stack>
            <TextField {...bigFieldProps} label={t.description} value={billForm.description}
              onChange={(e) => setBillForm((p) => ({ ...p, description: e.target.value }))} />
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>{t.billFile}</Typography>
              <Button variant="outlined" component="label" sx={{ minHeight: 52, fontSize: 16 }}>
                <CloudUploadIcon sx={{ mr: 1 }} />
                {receiptFile?.name || t.chooseFile}
                <input type="file" hidden accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleBillFile} />
              </Button>
            </Box>
            <Stack direction="row" gap={1.5} sx={{ mt: 1 }}>
              <Button type="submit" variant="contained" disabled={submitting} sx={{ ...bigSubmitSx, flex: 1 }}>
                {t.submitBill}
              </Button>
              <Button variant="outlined" onClick={() => setAction(null)} sx={{ minHeight: 56, fontSize: 16 }}>
                {t.cancel}
              </Button>
            </Stack>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default DriverScreen;
