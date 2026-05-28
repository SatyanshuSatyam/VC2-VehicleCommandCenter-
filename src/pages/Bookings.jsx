import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, MenuItem, Select } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BookingForm from '../components/forms/BookingForm';
import { bookingService } from '../services/bookingService';
import { clientService } from '../services/clientService';
import { vehicleService } from '../services/vehicleService';
import { driverService } from '../services/driverService';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const statusColors = { pending: 'warning', confirmed: 'info', ongoing: 'warning', completed: 'success', cancelled: 'error' };

const Bookings = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [clients, setClients] = useState({});
  const [vehicles, setVehicles] = useState({});
  const [drivers, setDrivers] = useState({});
  const [statusEdit, setStatusEdit] = useState(null);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [b, c, v, d] = await Promise.all([
        bookingService.getAll(),
        clientService.getAll(),
        vehicleService.getAll(),
        driverService.getAll(),
      ]);
      setRows(b.data.data || []);
      const clientMap = {};
      (c.data.data || []).forEach(x => (clientMap[x.id] = x));
      setClients(clientMap);
      const vehicleMap = {};
      (v.data.data || []).forEach(x => (vehicleMap[x.id] = x));
      setVehicles(vehicleMap);
      const driverMap = {};
      (d.data.data || []).forEach(x => (driverMap[x.id] = x));
      setDrivers(driverMap);
    } catch (err) {
      setError('Failed to load bookings. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await bookingService.update(id, { status: newStatus });
      setStatusEdit(null);
      fetchData();
    } catch (err) {
      alert('Failed to update booking status');
      console.error(err);
    }
  };

  const cols = [
    { key: 'id', label: 'Booking ID', render: v => `#${v}` },
    { key: 'clientId', label: 'Client', render: v => clients[v]?.name || '—' },
    { key: 'vehicleId', label: 'Vehicle', render: v => vehicles[v]?.registrationNumber || '—' },
    { key: 'driverId', label: 'Driver', render: v => (v ? drivers[v]?.name : '—') },
    { key: 'pickupLocation', label: 'Pickup' },
    { key: 'startDate', label: 'Start Date', render: v => formatDateTime(v) },
    { key: 'fare', label: 'Fare (₹)', render: v => formatCurrency(v), align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: (v, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip label={v} color={statusColors[v] || 'default'} size="small" />
          {statusEdit?.id === row.id ? (
            <Select
              size="small"
              value={statusEdit.newStatus || v}
              onChange={(e) => handleStatusChange(row.id, e.target.value)}
              sx={{ width: 100, ml: 1 }}
            >
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="confirmed">Confirmed</MenuItem>
              <MenuItem value="ongoing">Ongoing</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          ) : (
            <Button size="small" variant="text" onClick={() => setStatusEdit({ id: row.id, newStatus: v })}>
              Change
            </Button>
          )}
        </Box>
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (id, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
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

  const handleAdd = () => {
    setEditItem(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    try {
      await bookingService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert('Failed to delete booking');
      console.error(err);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editItem) {
        await bookingService.update(editItem.id, formData);
      } else {
        await bookingService.create(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Failed to save booking');
      console.error(err);
    }
  };

  if (busy) return <LoadingSpinner msg="Loading bookings..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            BOOKINGS ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Manage vehicle bookings and reservations
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={handleAdd}
        >
          ADD BOOKING
        </Button>
      </Box>
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <DataTable columns={cols} rows={rows} emptyMessage="No bookings found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Booking' : 'Add Booking'}
        </DialogTitle>
        <DialogContent>
          <BookingForm
            initialData={editItem}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Booking"
        message={`Are you sure you want to delete booking #${confirmDelete?.id}?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};
export default Bookings;
