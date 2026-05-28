import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import TripForm from '../components/forms/TripForm';
import { tripService } from '../services/tripService';
import { bookingService } from '../services/bookingService';
import { vehicleService } from '../services/vehicleService';
import { driverService } from '../services/driverService';
import { formatDate, formatDateTime } from '../utils/formatters';

const Trips = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [bookings, setBookings] = useState({});
  const [vehicles, setVehicles] = useState({});
  const [drivers, setDrivers] = useState({});
  const [isCompleteMode, setIsCompleteMode] = useState(false);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [t, b, v, d] = await Promise.all([
        tripService.getAll(),
        bookingService.getAll(),
        vehicleService.getAll(),
        driverService.getAll(),
      ]);
      setRows(t.data.data || []);
      const bookingMap = {};
      (b.data.data || []).forEach(x => (bookingMap[x.id] = x));
      setBookings(bookingMap);
      const vehicleMap = {};
      (v.data.data || []).forEach(x => (vehicleMap[x.id] = x));
      setVehicles(vehicleMap);
      const driverMap = {};
      (d.data.data || []).forEach(x => (driverMap[x.id] = x));
      setDrivers(driverMap);
    } catch (err) {
      setError('Failed to load trips. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const cols = [
    { key: 'id', label: 'Trip ID', render: v => `#${v}` },
    { key: 'bookingId', label: 'Booking Ref', render: v => `#${v}` },
    { key: 'bookingId', label: 'Vehicle', render: v => vehicles[bookings[v]?.vehicleId]?.registrationNumber || '—' },
    { key: 'bookingId', label: 'Driver', render: v => (bookings[v]?.driverId ? drivers[bookings[v].driverId]?.name : '—') },
    { key: 'startDate', label: 'Start Date', render: v => formatDateTime(v) },
    { key: 'endDate', label: 'End Date', render: v => (v ? formatDateTime(v) : '—') },
    { key: 'distance', label: 'Distance (km)', render: v => (v ? `${parseFloat(v).toLocaleString('en-IN')} km` : '—'), align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: v => (
        <Chip
          label={v}
          color={v === 'ongoing' ? 'warning' : v === 'completed' ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {row.status === 'ongoing' && (
            <Button
              size="small"
              variant="contained"
              sx={{ bgcolor: 'var(--vc2-accent)', fontSize: '0.75rem' }}
              onClick={() => handleCompleteTrip(row)}
            >
              Complete
            </Button>
          )}
          <Button size="small" variant="outlined" onClick={() => handleEdit(row)}>
            Edit
          </Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  const handleStartTrip = () => {
    setIsCompleteMode(false);
    setEditItem(null);
    setIsModalOpen(true);
  };

  const handleCompleteTrip = (item) => {
    setIsCompleteMode(true);
    setEditItem(item);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setIsCompleteMode(false);
    setEditItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await tripService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert('Failed to delete trip');
      console.error(err);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (isCompleteMode && editItem) {
        await tripService.complete(editItem.id, formData);
      } else if (editItem) {
        await tripService.update(editItem.id, formData);
      } else {
        await tripService.create(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Failed to save trip');
      console.error(err);
    }
  };

  if (busy) return <LoadingSpinner msg="Loading trips..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            TRIPS / LOGBOOK ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Track vehicle trips and journeys
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={handleStartTrip}
        >
          START TRIP
        </Button>
      </Box>
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <DataTable columns={cols} rows={rows} emptyMessage="No trips found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {isCompleteMode ? 'Complete Trip' : editItem ? 'Edit Trip' : 'Start Trip'}
        </DialogTitle>
        <DialogContent>
          <TripForm
            initialData={isCompleteMode ? editItem : editItem}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Trip"
        message={`Are you sure you want to delete trip #${confirmDelete?.id}?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};
export default Trips;
