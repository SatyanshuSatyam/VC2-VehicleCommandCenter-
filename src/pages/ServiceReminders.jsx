import { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, Alert, Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import toast from 'react-hot-toast';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ServiceReminderForm from '../components/forms/ServiceReminderForm';
import { serviceReminderService } from '../services/serviceReminderService';
import { vehicleService } from '../services/vehicleService';
import { formatDate, formatKm } from '../utils/formatters';
import { formatDaysLeft } from '../utils/alerts';

const STATUS_COLORS = {
  overdue: 'error',
  'due-soon': 'warning',
  upcoming: 'info',
  completed: 'success',
};

const STATUS_LABELS = {
  overdue: 'Overdue',
  'due-soon': 'Due Soon',
  upcoming: 'Upcoming',
  completed: 'Completed',
};

const ServiceReminders = () => {
  const [rows, setRows] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchData = async () => {
    setBusy(true);
    setError(null);
    try {
      const [r, v] = await Promise.all([serviceReminderService.getAll(), vehicleService.getAll()]);
      setRows(r.data.data || []);
      setAlerts(r.data.alerts || []);
      setVehicles(v.data.data || []);
    } catch (err) {
      setError('Failed to load service reminders. Please try again.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const cols = [
    { key: 'vehicle', label: 'Vehicle', render: (_, row) => <strong>{row.vehicle?.registrationNumber || '—'}</strong> },
    { key: 'title', label: 'Service' },
    { key: 'dueDate', label: 'Due Date', render: (v, row) => (v ? `${formatDate(v)}${row.daysLeft !== null && row.daysLeft !== undefined && !row.isCompleted ? ` (${formatDaysLeft(row.daysLeft)})` : ''}` : '—') },
    { key: 'dueOdometer', label: 'Due Odometer', align: 'right', render: (v, row) => (v !== null && v !== undefined ? `${formatKm(v)}${row.kmLeft !== null && row.kmLeft !== undefined && !row.isCompleted ? ` (${row.kmLeft > 0 ? `${row.kmLeft} km left` : 'reached'})` : ''}` : '—') },
    { key: 'vehicleOdometer', label: 'Current Odometer', align: 'right', render: (_, row) => formatKm(row.vehicle?.currentOdometer) },
    {
      key: 'reminderStatus',
      label: 'Status',
      render: (v) => <Chip label={STATUS_LABELS[v] || v} color={STATUS_COLORS[v] || 'default'} size="small" />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {row.isCompleted ? (
            <Button size="small" variant="outlined" onClick={() => handleToggleComplete(row, false)}>Reopen</Button>
          ) : (
            <Button size="small" variant="contained" sx={{ bgcolor: 'var(--vc2-accent)', fontSize: '0.75rem' }}
              onClick={() => handleToggleComplete(row, true)}>
              Mark Complete
            </Button>
          )}
          <Button size="small" variant="outlined" onClick={() => { setEditItem(row); setIsModalOpen(true); }}>Edit</Button>
          <Button size="small" variant="outlined" color="error" onClick={() => setConfirmDelete(row)}>Delete</Button>
        </Box>
      ),
    },
  ];

  const handleSubmit = async (formData) => {
    try {
      if (editItem) await serviceReminderService.update(editItem.id, formData);
      else await serviceReminderService.create(formData);
      toast.success(editItem ? 'Reminder updated' : 'Reminder added');
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save service reminder');
    }
  };

  const handleToggleComplete = async (row, isCompleted) => {
    try {
      await serviceReminderService.update(row.id, { isCompleted });
      toast.success(isCompleted ? 'Reminder marked complete' : 'Reminder reopened');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update reminder');
    }
  };

  const handleDelete = async () => {
    try {
      await serviceReminderService.delete(confirmDelete.id);
      setConfirmDelete(null);
      toast.success('Reminder deleted');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete reminder');
    }
  };

  if (busy) return <LoadingSpinner msg="Loading service reminders..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            SERVICE REMINDERS ({rows.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Alerts by due date or vehicle odometer reading
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={() => { setEditItem(null); setIsModalOpen(true); }}
        >
          ADD REMINDER
        </Button>
      </Box>

      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}

      {alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'var(--vc2-navy)' }}>
            Active Alerts ({alerts.length})
          </Typography>
          <Stack gap={1}>
            {alerts.map((alert) => (
              <Alert
                key={`${alert.id}-${alert.reminderStatus}`}
                severity={alert.reminderStatus === 'overdue' ? 'error' : 'warning'}
                variant="outlined"
              >
                <strong>{alert.vehicle?.registrationNumber || 'Vehicle'} — {alert.title}</strong>
                {' · '}
                {alert.reminderStatus === 'overdue' ? 'Overdue' : 'Due soon'}
                {alert.daysLeft !== null && alert.daysLeft !== undefined && (
                  <> · due {formatDate(alert.dueDate)} ({formatDaysLeft(alert.daysLeft)})</>
                )}
                {alert.kmLeft !== null && alert.kmLeft !== undefined && (
                  <> · {alert.dueOdometer !== null && alert.dueOdometer !== undefined ? `${formatKm(alert.dueOdometer)} due` : ''} ({alert.kmLeft > 0 ? `${alert.kmLeft} km left` : 'odometer reached'})</>
                )}
              </Alert>
            ))}
          </Stack>
        </Box>
      )}

      <DataTable columns={cols} rows={rows} emptyMessage="No service reminders yet. Add one to get alerts by date or odometer." />

      <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          {editItem ? 'Edit Service Reminder' : 'Add Service Reminder'}
        </DialogTitle>
        <DialogContent>
          <ServiceReminderForm
            key={editItem?.id || 'new'}
            initialData={editItem}
            vehicles={vehicles}
            onSubmit={handleSubmit}
            onCancel={() => setIsModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete Service Reminder"
        message={`Delete reminder "${confirmDelete?.title || ''}" for ${confirmDelete?.vehicle?.registrationNumber || 'this vehicle'}?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </Box>
  );
};

export default ServiceReminders;
