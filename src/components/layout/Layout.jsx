import { Box } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import SupportAssistant from '../support/SupportAssistant';
import { useState } from 'react';

const W = 240;
const Layout = ({ children }) => {
  const [open, setOpen] = useState(true);
  return (
    <Box sx={{ display:'flex', minHeight:'100vh', bgcolor:'var(--vc2-bg)' }}>
      <Sidebar open={open} drawerWidth={W} />
      <Box sx={{ flexGrow:1, ml: open ? W+'px' : 0, transition:'margin .25s', display:'flex', flexDirection:'column' }}>
        <Navbar onMenu={() => setOpen(!open)} />
        <Box sx={{ p:3, mt:'64px', flexGrow:1 }}>{children}</Box>
      </Box>
      <SupportAssistant />
    </Box>
  );
};
export default Layout;
