import { useState, useEffect } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import DriverForm from '../components/forms/DriverForm';
import { driverService } from '../services/driverService';
import { formatDate, formatCurrency } from '../utils/formatters';
import { DRIVER_STATUS_COLORS } from '../utils/constants';

const Drivers = () => {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await driverService.getAll();
      setRows(res.data.data || []);
    } catch (err) {
      setError('Failed to load drivers. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const isLicenseExpired = (date) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  const cols = [
    { key: 'name', label: 'Name', render: (v) => <strong>{v}</strong> },
    { key: 'phone', label: 'Phone' },
    { key: 'licenseNumber', label: 'License No.' },
    {
      key: 'licenseExpiry',
      label: 'License Expiry',
      render: (v) => (
        <span style={{ color: isLicenseExpired(v) ? '#d32f2f' : 'inherit' }}>
          {isLicenseExpired(v) && '🔴 '}
          {formatDate(v)}
        </span>
      ),
    },
    { key: 'standardRate', label: 'Std Rate', render: (v) => `${formatCurrency(v)}/hr`, align: 'right' },
    { key: 'overtimeRate', label: 'OT Rate', render: (v) => `${formatCurrency(v)}/hr`, align: 'right' },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Chip label={v} color={DRIVER_STATUS_COLORS[v] || 'default'} size="small" />,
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
      if (editItem) await driverService.update(editItem.id, formData);
      else await driverService.create(formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save driver');
    }
  };

  const handleDelete = async () => {
    try {
      await driverService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete driver');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading drivers..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            DRIVERS ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">Manage your fleet drivers</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
        >
          ADD DRIVER
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <DataTable columns={cols} rows={rows} emptyMessage="No drivers found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Driver' : 'Add Driver'}
        </DialogTitle>
        <DialogContent>
          <DriverForm initialData={editItem} onSubmit={handleSubmit} onCancel={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Driver"
        message={`Are you sure you want to delete ${confirmDelete?.name}? Their trips will be kept but unassigned.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default Drivers;
