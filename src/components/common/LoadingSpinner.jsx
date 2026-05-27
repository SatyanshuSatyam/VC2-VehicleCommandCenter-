import { Box, CircularProgress, Typography } from '@mui/material';
const LoadingSpinner = ({ msg='Loading...' }) => (
  <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', p:8, gap:2 }}>
    <CircularProgress sx={{ color:'var(--vc2-blue)' }} />
    <Typography variant="body2" color="text.secondary" sx={{ fontFamily:'Rajdhani', letterSpacing:1 }}>{msg}</Typography>
  </Box>
);
export default LoadingSpinner;
