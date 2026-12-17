import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Typography, Divider } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import DashboardIcon     from '@mui/icons-material/Dashboard';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import PersonIcon        from '@mui/icons-material/Person';
import PeopleIcon        from '@mui/icons-material/People';
import BookOnlineIcon    from '@mui/icons-material/BookOnline';
import RouteIcon         from '@mui/icons-material/Route';
import ReceiptIcon       from '@mui/icons-material/Receipt';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import PaymentsIcon from '@mui/icons-material/Payments';
import BuildIcon from '@mui/icons-material/Build';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

const NAV = [
  { label:'Dashboard',     path:'/',          icon:<DashboardIcon /> },
  { label:'Analytics',     path:'/analytics', icon:<AnalyticsIcon /> },
  { label:'Vehicles',      path:'/vehicles',  icon:<DirectionsCarIcon /> },
  { label:'Drivers',       path:'/drivers',   icon:<PersonIcon /> },
  { label:'Clients',       path:'/clients',   icon:<PeopleIcon /> },
  { label:'Bookings',      path:'/bookings',  icon:<BookOnlineIcon /> },
  { label:'Trips / Logbook', path:'/trips',   icon:<RouteIcon /> },
  { label:'Expenses',      path:'/expenses',  icon:<ReceiptIcon /> },
  { label:'EMI Payments',  path:'/emi',       icon:<AccountBalanceIcon /> },
  { label:'Payments',      path:'/payments',  icon:<PaymentsIcon /> },
  { label:'Service Reminders', path:'/reminders', icon:<BuildIcon /> },
  { label:'Driver Screen', path:'/driver',    icon:<AssignmentIndIcon /> },
  { label:'Support',       path:'/support',   icon:<SupportAgentIcon /> },
];

const Sidebar = ({ open, drawerWidth }) => {
  const nav = useNavigate();
  const loc = useLocation();
  return (
    <Drawer variant="persistent" open={open} sx={{
      '& .MuiDrawer-paper': { width: drawerWidth, bgcolor:'var(--vc2-navy)', color:'#fff', mt:'64px', border:'none', borderRight:'1px solid rgba(255,255,255,0.06)' }
    }}>
      <Box sx={{ p:2, pt:2.5 }}>
        <Typography variant="caption" sx={{ color:'rgba(255,255,255,0.35)', letterSpacing:2, fontFamily:'Rajdhani', fontWeight:600 }}>
          NAVIGATION
        </Typography>
      </Box>
      <Divider sx={{ borderColor:'rgba(255,255,255,0.08)' }} />
      <List sx={{ px:1, py:1 }}>
        {NAV.map(({ label, path, icon }) => {
          const active = loc.pathname === path;
          return (
            <ListItem key={path} disablePadding sx={{ mb:0.5 }}>
              <ListItemButton onClick={() => nav(path)} sx={{
                borderRadius:1.5,
                bgcolor: active ? 'var(--vc2-accent)' : 'transparent',
                '&:hover': { bgcolor: active ? 'var(--vc2-accent)' : 'rgba(255,255,255,0.06)' },
                py:1,
              }}>
                <ListItemIcon sx={{ color:'rgba(255,255,255,0.85)', minWidth:36 }}>{icon}</ListItemIcon>
                <ListItemText primary={label} slotProps={{ primary: { fontSize:13.5, fontFamily:'DM Sans', fontWeight: active ? 600 : 400 } }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Drawer>
  );
};
export default Sidebar;
