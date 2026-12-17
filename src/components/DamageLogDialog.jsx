import { useEffect, useState } from 'react';
import {
  Box, Button, Chip, Dialog, DialogContent, DialogTitle, IconButton, Link, Stack, TextField, Typography, Alert, CircularProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import toast from 'react-hot-toast';
import { damageService } from '../services/damageService';
import { assetUrl, formatDateTime } from '../utils/formatters';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

const DamageLogDialog = ({ open, trip, onClose }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [phase, setPhase] = useState('before');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    if (!trip?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await damageService.getAll(trip.id);
      setLogs(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load damage log.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && trip?.id) {
      setPhase('before');
      setDescription('');
      setFile(null);
      setError('');
      loadLogs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, trip?.id]);

  const handleFile = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) {
      setError('File is too large (max 5MB)');
      e.target.value = '';
      return;
    }
    if (!ACCEPTED.includes(selected.type)) {
      setError('Only JPG, PNG, WEBP and PDF files are allowed');
      e.target.value = '';
      return;
    }
    setFile(selected);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a photo to upload.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      await damageService.upload({ tripId: trip.id, phase, description: description.trim(), photo: file });
      setDescription('');
      setFile(null);
      const input = document.getElementById('damage-photo-input');
      if (input) input.value = '';
      toast.success('Damage log photo uploaded');
      await loadLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this damage log entry?')) return;
    try {
      await damageService.delete(id);
      toast.success('Damage log entry deleted');
      loadLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete entry.');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18 }}>
        Damage Log — {trip?.tripNumber || `#${trip?.id || ''}`}
      </DialogTitle>
      <DialogContent>
        <Box component="form" onSubmit={handleUpload} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <Stack direction="row" gap={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Inspection phase:</Typography>
            <Button
              size="small"
              variant={phase === 'before' ? 'contained' : 'outlined'}
              sx={{ bgcolor: phase === 'before' ? 'var(--vc2-navy)' : undefined }}
              onClick={() => setPhase('before')}
            >
              Before Trip
            </Button>
            <Button
              size="small"
              variant={phase === 'after' ? 'contained' : 'outlined'}
              sx={{ bgcolor: phase === 'after' ? 'var(--vc2-navy)' : undefined }}
              onClick={() => setPhase('after')}
            >
              After Trip
            </Button>
          </Stack>

          <TextField
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Scratch on rear bumper"
            fullWidth
            size="small"
          />

          <Box
            component="label"
            sx={{
              display: 'block',
              border: '2px dashed var(--vc2-border)',
              borderRadius: 2,
              p: 2,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': { bgcolor: 'rgba(26, 58, 107, 0.02)' },
            }}
          >
            <CloudUploadIcon sx={{ fontSize: 30, color: 'var(--vc2-navy)', mb: 0.5 }} />
            <Typography variant="body2">
              {file?.name || 'Click to choose a photo (JPG, PNG, WEBP or PDF, max 5MB)'}
            </Typography>
            <input id="damage-photo-input" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleFile} style={{ display: 'none' }} />
          </Box>

          <Box>
            <Button type="submit" variant="contained" disabled={uploading} sx={{ bgcolor: 'var(--vc2-accent)' }}>
              {uploading ? 'Uploading...' : 'Upload Photo'}
            </Button>
          </Box>
        </Box>

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Saved Entries ({logs.length})
        </Typography>

        {loading ? (
          <Box sx={{ textAlign: 'center', py: 3 }}><CircularProgress size={24} /></Box>
        ) : logs.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ pb: 2 }}>
            No damage photos recorded for this trip yet.
          </Typography>
        ) : (
          <Stack gap={1.5} sx={{ pb: 1 }}>
            {logs.map((log) => (
              <Box
                key={log.id}
                sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', border: '1px solid var(--vc2-border)', borderRadius: 1.5, p: 1.5 }}
              >
                <Box>
                  <Stack direction="row" gap={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
                    <Chip
                      label={log.phase === 'before' ? 'Before Trip' : 'After Trip'}
                      color={log.phase === 'before' ? 'warning' : 'success'}
                      size="small"
                    />
                    <Typography variant="caption" color="text.secondary">{formatDateTime(log.createdAt)}</Typography>
                  </Stack>
                  {log.description && <Typography variant="body2" sx={{ mt: 0.5 }}>{log.description}</Typography>}
                  <Link href={assetUrl(log.photoUrl)} target="_blank" rel="noreferrer" variant="caption">
                    View photo
                  </Link>
                </Box>
                <IconButton size="small" color="error" onClick={() => handleDelete(log.id)} aria-label="Delete damage log entry">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DamageLogDialog;
