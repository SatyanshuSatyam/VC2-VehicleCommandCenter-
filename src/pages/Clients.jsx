import { useState, useEffect } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ClientForm from '../components/forms/ClientForm';
import { clientService } from '../services/clientService';

const Clients = () => {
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
      const res = await clientService.getAll();
      setRows(res.data.data || []);
    } catch (err) {
      setError('Failed to load clients. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const cols = [
    { key: 'name', label: 'Name', render: (v) => <strong>{v}</strong> },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (v) => v || '—' },
    { key: 'vendorType', label: 'Vendor Type', render: (v) => v || '—' },
    { key: 'gstNumber', label: 'GST No.', render: (v) => v || '—' },
    { key: 'address', label: 'Address', render: (v) => v || '—' },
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
      if (editItem) await clientService.update(editItem.id, formData);
      else await clientService.create(formData);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save client');
    }
  };

  const handleDelete = async () => {
    try {
      await clientService.delete(confirmDelete.id);
      setConfirmDelete(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete client');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading clients..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            CLIENTS ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">Corporate, railway, hotel and individual customers</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
        >
          ADD CLIENT
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      <DataTable columns={cols} rows={rows} emptyMessage="No clients found." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Client' : 'Add Client'}
        </DialogTitle>
        <DialogContent>
          <ClientForm initialData={editItem} onSubmit={handleSubmit} onCancel={() => setIsModalOpen(false)} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Client"
        message={`Are you sure you want to delete ${confirmDelete?.name}?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default Clients;
