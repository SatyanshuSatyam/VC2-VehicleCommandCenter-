import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import toast from 'react-hot-toast';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TripForm from '../components/forms/TripForm';
import DamageLogDialog from '../components/DamageLogDialog';
import { tripService } from '../services/tripService';
import { exportService } from '../services/exportService';
import { formatCurrency, formatDateTime, formatKm, formatHrs } from '../utils/formatters';
import { openWhatsApp, buildTripSummaryMessage } from '../utils/whatsapp';

const Trips = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [mode, setMode] = useState('create');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [damageTrip, setDamageTrip] = useState(null);
  const [exporting, setExporting] = useState(false);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await tripService.getAll();
      setRows(res.data.data || []);
    } catch (err) {
      setError('Failed to load trips. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const shareTrip = (trip) => {
    const phone = trip.booking?.client?.phone;
    if (!phone) {
      toast.error('Client has no phone number. Add one on the Clients page first.');
      return;
    }
    openWhatsApp(phone, buildTripSummaryMessage(trip));
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportService.downloadTrips();
      toast.success('Trips exported to Excel');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export trips. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const cols = [
    { key: 'tripNumber', label: 'Trip', render: (v) => <strong>{v}</strong> },
    { key: 'booking', label: 'Booking', render: (_, row) => row.booking?.bookingNumber || '—' },
    { key: 'vehicle', label: 'Vehicle', render: (_, row) => row.booking?.vehicle?.registrationNumber || '—' },
    { key: 'client', label: 'Client', render: (_, row) => row.booking?.client?.name || '—' },
    { key: 'driver', label: 'Driver', render: (_, row) => row.driver?.name || '—' },
    { key: 'journey', label: 'Journey', render: (_, row) => `${row.journeyFrom || '—'} → ${row.journeyTo || '—'}` },
    { key: 'startDateTime', label: 'Start', render: (v) => formatDateTime(v) },
    { key: 'endDateTime', label: 'End', render: (v) => formatDateTime(v) },
    { key: 'distanceKm', label: 'Distance', render: (v) => (v ? formatKm(v) : '—'), align: 'right' },
    { key: 'durationHours', label: 'Hours', render: (v) => (v ? formatHrs(v) : '—'), align: 'right' },
    { key: 'earnings', label: 'Earnings', render: (v) => formatCurrency(v), align: 'right' },
    { key: 'driverCost', label: 'Driver Cost', render: (v) => formatCurrency(v), align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <Chip label={v} color={v === 'ongoing' ? 'warning' : v === 'completed' ? 'success' : 'default'} size="small" />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
          <Tooltip title="Share trip summary on WhatsApp">
            <IconButton size="small" color="success" aria-label="Share trip on WhatsApp" onClick={() => shareTrip(row)}>
              <WhatsAppIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Damage log (before/after photos)">
            <IconButton size="small" sx={{ color: 'var(--vc2-navy)' }} aria-label="Open damage log" onClick={() => setDamageTrip(row)}>
              <PhotoCameraIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {row.status === 'ongoing' && (
            <Button size="small" variant="contained" sx={{ bgcolor: 'var(--vc2-accent)', fontSize: '0.75rem' }}
              onClick={() => { setMode('complete'); setEditItem(row); setIsModalOpen(true); }}>
              Complete
            </Button>
          )}
          <Button size="small" variant="outlined"
            onClick={() => { setMode('edit'); setEditItem(row); setIsModalOpen(true); }}>
            Edit
          </Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      let res;
      if (mode === 'complete' && editItem) res = await tripService.complete(editItem.id, formData);
      else if (mode === 'edit' && editItem) res = await tripService.update(editItem.id, formData);
      else res = await tripService.create(formData);
      const warnings = res.data?.warnings || [];
      warnings.forEach((w) => toast(w, { icon: '⚠️', duration: 6000 }));
      toast.success(mode === 'complete' ? 'Trip completed' : mode === 'edit' ? 'Trip updated' : 'Trip started');
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save trip');
    }
  };

  const handleDelete = async () => {
    try {
      await tripService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trip');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading trips..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            TRIPS / LOGBOOK ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">Journeys, odometer readings and driver pay</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            disabled={exporting}
            onClick={handleExport}
            sx={{ fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          >
            {exporting ? 'EXPORTING...' : 'EXPORT EXCEL'}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
            onClick={() => { setMode('create'); setEditItem(null); setIsModalOpen(true); }}
          >
            START TRIP
          </Button>
        </Box>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <DataTable columns={cols} rows={rows} emptyMessage="No trips found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {mode === 'complete' ? 'Complete Trip' : mode === 'edit' ? 'Edit Trip' : 'Start Trip'}
        </DialogTitle>
        <DialogContent>
          <TripForm
            key={`${mode}-${editItem?.id || 'new'}`}
            initialData={editItem}
            mode={mode}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <DamageLogDialog
        open={!!damageTrip}
        trip={damageTrip}
        onClose={() => setDamageTrip(null)}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Trip"
        message={`Delete trip ${confirmDelete?.tripNumber || ''}? This removes its linked expenses and damage log entries.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default Trips;
