import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent,
  TextField, MenuItem, Alert, Paper, Tabs, Tab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { supportService } from '../services/supportService';
import { useAuth } from '../context/AuthContext';
import { formatDateTime } from '../utils/formatters';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_COLORS,
  SUPPORT_PRIORITY_COLORS,
} from '../utils/constants';

const EMPTY_CREATE_FORM = { subject: '', category: 'other', priority: 'medium', message: '' };

const Support = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'admin';

  const [activeTab, setActiveTab] = useState(isAdmin ? 'all' : 'mine');
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE_FORM);
  const [createBusy, setCreateBusy] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [createdInfo, setCreatedInfo] = useState(null);

  const [viewTicket, setViewTicket] = useState(null);

  const [editTicket, setEditTicket] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: 'open', priority: 'medium', resolutionNotes: '' });
  const [updateBusy, setUpdateBusy] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  const loadTickets = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = (isAdmin && activeTab === 'all')
        ? await supportService.getAllTickets()
        : await supportService.getMyTickets();
      setRows(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load support tickets. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAdmin]);

  const openCreate = () => {
    setCreateForm(EMPTY_CREATE_FORM);
    setCreateError(null);
    setCreateOpen(true);
  };

  const handleCreateChange = (field) => (e) => {
    setCreateForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (createError) setCreateError(null);
  };

  const submitCreate = async () => {
    if (!createForm.subject.trim()) {
      setCreateError('Please enter a subject.');
      return;
    }
    if (!createForm.message.trim()) {
      setCreateError('Please describe the issue.');
      return;
    }
    setCreateBusy(true);
    setCreateError(null);
    try {
      const res = await supportService.createTicket({
        subject: createForm.subject.trim(),
        message: createForm.message.trim(),
        category: createForm.category,
        priority: createForm.priority,
        pagePath: location.pathname,
      });
      const ticket = res.data?.data;
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE_FORM);
      setCreatedInfo(ticket?.ticketNumber
        ? `Support ticket ${ticket.ticketNumber} created. You can track its status below.`
        : 'Support ticket created.');
      await loadTickets();
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create support ticket. Please try again.');
    } finally {
      setCreateBusy(false);
    }
  };

  const openUpdate = (row) => {
    setEditTicket(row);
    setUpdateForm({
      status: row.status || 'open',
      priority: row.priority || 'medium',
      resolutionNotes: row.resolutionNotes || '',
    });
    setUpdateError(null);
  };

  const submitUpdate = async () => {
    if (!editTicket) return;
    setUpdateBusy(true);
    setUpdateError(null);
    try {
      await supportService.updateTicket(editTicket.id, {
        status: updateForm.status,
        priority: updateForm.priority,
        resolutionNotes: updateForm.resolutionNotes,
      });
      setEditTicket(null);
      await loadTickets();
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Failed to update ticket. Please try again.');
    } finally {
      setUpdateBusy(false);
    }
  };

  const columns = [
    { key: 'ticketNumber', label: 'Ticket', render: (v) => <strong>{v}</strong> },
    { key: 'subject', label: 'Subject' },
    {
      key: 'category',
      label: 'Category',
      render: (v) => SUPPORT_CATEGORY_LABELS[v] || v || '—',
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (v) => (
        <Chip
          size="small"
          label={SUPPORT_PRIORITY_LABELS[v] || v || '—'}
          color={SUPPORT_PRIORITY_COLORS[v] || 'default'}
          variant="outlined"
        />
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => (
        <Chip
          size="small"
          label={SUPPORT_STATUS_LABELS[v] || v || '—'}
          color={SUPPORT_STATUS_COLORS[v] || 'default'}
        />
      ),
    },
    { key: 'createdAt', label: 'Created', render: (v) => formatDateTime(v) },
    ...(isAdmin && activeTab === 'all'
      ? [{
          key: 'user',
          label: 'Raised By',
          render: (_, row) => (row.user ? `${row.user.username} (${row.user.email})` : 'Deleted user'),
        }]
      : []),
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        isAdmin && activeTab === 'all'
          ? <Button size="small" variant="outlined" onClick={() => openUpdate(row)}>Update</Button>
          : <Button size="small" variant="outlined" onClick={() => setViewTicket(row)}>View</Button>
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 24, color: 'var(--vc2-navy)' }}>
            SUPPORT TICKETS
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Raise issues the Support Assistant could not solve and track their resolution
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: 'var(--vc2-navy)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: 1 }}
          onClick={openCreate}
        >
          ADD TICKET
        </Button>
      </Box>

      <Paper elevation={0} sx={{ p: 2, mb: 3, border: '1px solid var(--vc2-border)', borderRadius: 2 }}>
        <Typography sx={{ fontWeight: 600, fontSize: 14, mb: 0.5 }}>
          Need quick help?
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Use the VC2 Support Assistant (chat button at the bottom-right) for instant guidance on navigating VC2 and fixing errors.
          It only answers VC2 questions and never asks for passwords or tokens. If it cannot resolve your issue, raise a ticket here with the
          page you were on, what you were trying to do and the exact error message. Never include passwords, tokens or secrets in a ticket.
        </Typography>
      </Paper>

      {createdInfo && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setCreatedInfo(null)}>
          {createdInfo}
        </Alert>
      )}

      {isAdmin && (
        <Tabs
          value={activeTab}
          onChange={(_, value) => setActiveTab(value)}
          sx={{ mb: 2, borderBottom: '1px solid var(--vc2-border)' }}
        >
          <Tab value="all" label="All Tickets (Admin)" />
          <Tab value="mine" label="My Tickets" />
        </Tabs>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="caption" color="text.secondary">
          {busy ? 'Loading…' : `${rows.length} ticket${rows.length === 1 ? '' : 's'}`}
        </Typography>
        {isAdmin && activeTab === 'all' && (
          <Typography variant="caption" color="text.secondary">
            As an admin you can update status, priority and resolution notes for any ticket.
          </Typography>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {busy
        ? <LoadingSpinner msg="Loading support tickets..." />
        : (
          <DataTable
            columns={columns}
            rows={rows}
            emptyMessage={isAdmin && activeTab === 'all'
              ? 'No support tickets have been raised yet.'
              : 'You have not raised any support tickets yet. Use ADD TICKET or the Support Assistant to raise a query.'}
          />
        )}

      {/* Create ticket dialog */}
      <Dialog open={createOpen} onClose={() => !createBusy && setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          Raise a Query to Support
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={(e) => { e.preventDefault(); submitCreate(); }} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {createError && <Alert severity="error">{createError}</Alert>}
            <TextField
              label="Subject"
              value={createForm.subject}
              onChange={handleCreateChange('subject')}
              required
              fullWidth
              slotProps={{ htmlInput: { maxLength: 160 } }}
            />
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField label="Category" select value={createForm.category} onChange={handleCreateChange('category')} fullWidth>
                {SUPPORT_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
              </TextField>
              <TextField label="Priority" select value={createForm.priority} onChange={handleCreateChange('priority')} fullWidth>
                {Object.entries(SUPPORT_PRIORITY_LABELS).map(([value, label]) => (
                  <MenuItem key={value} value={value}>{label}</MenuItem>
                ))}
              </TextField>
            </Box>
            <TextField
              label="Describe the issue"
              value={createForm.message}
              onChange={handleCreateChange('message')}
              required
              fullWidth
              multiline
              minRows={4}
              maxRows={8}
              placeholder="What were you trying to do? What exact error appeared?"
              slotProps={{ htmlInput: { maxLength: 4000 } }}
            />
            <Typography variant="caption" color="text.secondary">
              Page attached automatically: {location.pathname}. Do not include passwords, tokens or secrets.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={() => setCreateOpen(false)} disabled={createBusy}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={createBusy} sx={{ bgcolor: 'var(--vc2-navy)' }}>
                {createBusy ? 'Submitting…' : 'Submit Ticket'}
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Operator view dialog */}
      <Dialog open={!!viewTicket} onClose={() => setViewTicket(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          Ticket {viewTicket?.ticketNumber}
        </DialogTitle>
        <DialogContent>
          {viewTicket && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 1 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Subject</Typography>
                <Typography sx={{ fontWeight: 600 }}>{viewTicket.subject}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip size="small" label={SUPPORT_CATEGORY_LABELS[viewTicket.category] || viewTicket.category} variant="outlined" />
                <Chip size="small" label={`Priority: ${SUPPORT_PRIORITY_LABELS[viewTicket.priority] || viewTicket.priority}`} color={SUPPORT_PRIORITY_COLORS[viewTicket.priority] || 'default'} variant="outlined" />
                <Chip size="small" label={SUPPORT_STATUS_LABELS[viewTicket.status] || viewTicket.status} color={SUPPORT_STATUS_COLORS[viewTicket.status] || 'default'} />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Created</Typography>
                <Typography variant="body2">{formatDateTime(viewTicket.createdAt)}</Typography>
              </Box>
              {viewTicket.pagePath && (
                <Box>
                  <Typography variant="caption" color="text.secondary">Page</Typography>
                  <Typography variant="body2">{viewTicket.pagePath}</Typography>
                </Box>
              )}
              <Box>
                <Typography variant="caption" color="text.secondary">Your message</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{viewTicket.message}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Resolution notes</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {viewTicket.resolutionNotes || 'No resolution notes yet.'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => setViewTicket(null)}>Close</Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      {/* Admin update dialog */}
      <Dialog open={!!editTicket} onClose={() => !updateBusy && setEditTicket(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
          Update Ticket {editTicket?.ticketNumber}
        </DialogTitle>
        <DialogContent>
          {editTicket && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              {updateError && <Alert severity="error">{updateError}</Alert>}
              <Box>
                <Typography variant="caption" color="text.secondary">Subject</Typography>
                <Typography sx={{ fontWeight: 600 }}>{editTicket.subject}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Raised by</Typography>
                  <Typography variant="body2">
                    {editTicket.user ? `${editTicket.user.username} (${editTicket.user.email})` : 'Deleted user'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2">{formatDateTime(editTicket.createdAt)}</Typography>
                </Box>
                {editTicket.pagePath && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Page</Typography>
                    <Typography variant="body2">{editTicket.pagePath}</Typography>
                  </Box>
                )}
              </Box>
              <Box sx={{ p: 1.5, bgcolor: '#f7f9fd', border: '1px solid var(--vc2-border)', borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">Message</Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 160, overflowY: 'auto' }}>
                  {editTicket.message}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <TextField label="Status" select value={updateForm.status} onChange={(e) => setUpdateForm((p) => ({ ...p, status: e.target.value }))} fullWidth>
                  {Object.entries(SUPPORT_STATUS_LABELS).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </TextField>
                <TextField label="Priority" select value={updateForm.priority} onChange={(e) => setUpdateForm((p) => ({ ...p, priority: e.target.value }))} fullWidth>
                  {Object.entries(SUPPORT_PRIORITY_LABELS).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </TextField>
              </Box>
              <TextField
                label="Resolution notes"
                value={updateForm.resolutionNotes}
                onChange={(e) => setUpdateForm((p) => ({ ...p, resolutionNotes: e.target.value }))}
                fullWidth
                multiline
                minRows={3}
                maxRows={7}
                placeholder="Add what was done or the fix for the user"
                slotProps={{ htmlInput: { maxLength: 4000 } }}
              />
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={() => setEditTicket(null)} disabled={updateBusy}>Cancel</Button>
                <Button variant="contained" onClick={submitUpdate} disabled={updateBusy} sx={{ bgcolor: 'var(--vc2-navy)' }}>
                  {updateBusy ? 'Saving…' : 'Save Update'}
                </Button>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Support;
