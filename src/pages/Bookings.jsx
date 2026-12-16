import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, MenuItem, Select } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BookingForm from '../components/forms/BookingForm';
import { bookingService } from '../services/bookingService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { BOOKING_STATUS_COLORS, RENTAL_TYPE_LABELS } from '../utils/constants';

const Bookings = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [statusEdit, setStatusEdit] = useState(null);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await bookingService.getAll();
      setRows(res.data.data || []);
    } catch (err) {
      setError('Failed to load bookings. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await bookingService.update(id, { status: newStatus });
      setStatusEdit(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  const cols = [
    { key: 'bookingNumber', label: 'Booking', render: (v) => <strong>{v}</strong> },
    { key: 'client', label: 'Client', render: (_, row) => row.client?.name || '—' },
    { key: 'vehicle', label: 'Vehicle', render: (_, row) => row.vehicle?.registrationNumber || '—' },
    { key: 'rentalType', label: 'Type', render: (v) => RENTAL_TYPE_LABELS[v] || v },
    { key: 'rate', label: 'Rate (₹)', render: (v) => formatCurrency(v), align: 'right' },
    { key: 'startDate', label: 'Start', render: (v) => formatDate(v) },
    { key: 'endDate', label: 'End', render: (v) => formatDate(v) },
    { key: 'advancePayment', label: 'Advance', render: (v) => formatCurrency(v), align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: (v, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip label={v} color={BOOKING_STATUS_COLORS[v] || 'default'} size="small" />
          {statusEdit?.id === row.id ? (
            <Select
              size="small"
              value={statusEdit.newStatus || v}
              onChange={(e) => handleStatusChange(row.id, e.target.value)}
              sx={{ width: 110 }}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          ) : (
            <Button size="small" onClick={() => setStatusEdit({ id: row.id, newStatus: v })}>Change</Button>
          )}
        </Box>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={() => { setEditItem(row); setIsModalOpen(true); }}>Edit</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      if (editItem) await bookingService.update(editItem.id, formData);
      else await bookingService.create(formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save booking');
    }
  };

  const handleDelete = async () => {
    try {
      await bookingService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete booking');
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
          <Typography variant="caption" color="text.secondary">Manage vehicle bookings and rental contracts</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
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
          <BookingForm initialData={editItem} onSubmit={handleSubmit} onCancel={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Booking"
        message={`Delete booking ${confirmDelete?.bookingNumber || ''}? Its trips will also be removed.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default Bookings;
