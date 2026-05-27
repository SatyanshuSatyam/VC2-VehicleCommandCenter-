import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
const ConfirmDialog = ({ open, title='Confirm Action', message, onConfirm, onCancel }) => (
  <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:20 }}>{title}</DialogTitle>
    <DialogContent><Typography>{message}</Typography></DialogContent>
    <DialogActions sx={{ p:2, gap:1 }}>
      <Button onClick={onCancel} variant="outlined">Cancel</Button>
      <Button onClick={onConfirm} variant="contained" sx={{ bgcolor:'var(--vc2-accent)' }}>Confirm</Button>
    </DialogActions>
  </Dialog>
);
export default ConfirmDialog;
