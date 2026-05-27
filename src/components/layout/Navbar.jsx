import { AppBar, Toolbar, IconButton, Typography, Box, Chip, Avatar } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../context/AuthContext';

const Navbar = ({ onMenu }) => {
  const { user, logout } = useAuth();
  return (
    <AppBar position="fixed" elevation={0} sx={{ bgcolor:'var(--vc2-navy)', borderBottom:'1px solid rgba(255,255,255,0.08)', zIndex:1300 }}>
      <Toolbar sx={{ gap:2 }}>
        <IconButton color="inherit" onClick={onMenu}><MenuIcon /></IconButton>
        <Typography variant="h6" sx={{ fontFamily:'Rajdhani,sans-serif', fontWeight:700, letterSpacing:2, flexGrow:1, fontSize:20 }}>
          VC2 <Box component="span" sx={{ color:'var(--vc2-accent)', ml:0.5 }}>▸</Box> VEHICLE COMMAND CENTER
        </Typography>
        {user && (
          <Box sx={{ display:'flex', alignItems:'center', gap:1.5 }}>
            <Chip label={user.role.toUpperCase()} size="small" sx={{ bgcolor:'var(--vc2-accent)', color:'#fff', fontFamily:'Rajdhani', fontWeight:700 }} />
            <Avatar sx={{ width:32, height:32, bgcolor:'var(--vc2-blue)', fontSize:14, fontFamily:'Rajdhani', fontWeight:700 }}>
              {(user.username||'?')[0].toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ color:'rgba(255,255,255,0.8)' }}>{user.username}</Typography>
            <IconButton color="inherit" size="small" onClick={logout} title="Logout"><LogoutIcon fontSize="small" /></IconButton>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};
export default Navbar;
