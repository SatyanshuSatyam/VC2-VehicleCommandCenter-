import { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Typography, CircularProgress, Alert, Tabs, Tab } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const DEMO_CREDENTIALS = {
  user:  { email: 'user@vc2fleet.com',  password: 'User@123',  label: 'Normal user' },
  admin: { email: 'admin@vc2fleet.com', password: 'Admin@123', label: 'Administrator' },
};

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [portal, setPortal] = useState('user');
  const [form, setForm] = useState({ email:'', password:'' });
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState('');

  const switchPortal = (_, next) => {
    setPortal(next);
    setForm({ email:'', password:'' });
    setErr('');
  };

  const fillDemo = () => {
    const demo = DEMO_CREDENTIALS[portal];
    setForm({ email: demo.email, password: demo.password });
    setErr('');
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await login({ ...form, portal }); nav('/'); }
    catch (ex) { setErr(ex.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  const demo = DEMO_CREDENTIALS[portal];

  return (
    <Box sx={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(135deg, var(--vc2-navy) 0%, var(--vc2-blue) 100%)' }}>
      <Card sx={{ width:420, borderRadius:3, boxShadow:'0 24px 64px rgba(0,0,0,0.35)' }}>
        <CardContent sx={{ p:5 }}>
          <Box sx={{ textAlign:'center', mb:3 }}>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:32, color:'var(--vc2-navy)', letterSpacing:2 }}>
              VC2
            </Typography>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:600, fontSize:14, color:'var(--vc2-accent)', letterSpacing:3, textTransform:'uppercase' }}>
              Vehicle Command Center
            </Typography>
          </Box>
          <Tabs value={portal} onChange={switchPortal} variant="fullWidth" sx={{ mb:2 }}>
            <Tab value="user"  label="USER LOGIN"  sx={{ fontFamily:'Rajdhani', fontWeight:700, letterSpacing:1 }} />
            <Tab value="admin" label="ADMIN LOGIN" sx={{ fontFamily:'Rajdhani', fontWeight:700, letterSpacing:1 }} />
          </Tabs>
          {err && <Alert severity="error" sx={{ mb:2 }}>{err}</Alert>}
          <form onSubmit={submit}>
            <TextField fullWidth label="Email Address" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} margin="normal" required size="small" />
            <TextField fullWidth label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} margin="normal" required size="small" />
            <Button fullWidth type="submit" variant="contained" sx={{ mt:3, py:1.5, bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:700, fontSize:15, letterSpacing:1.5, '&:hover':{ bgcolor:'var(--vc2-blue)' } }} disabled={busy}>
              {busy ? <CircularProgress size={22} color="inherit" /> : (portal === 'admin' ? 'SIGN IN AS ADMIN' : 'SIGN IN AS USER')}
            </Button>
          </form>
          <Box sx={{ mt:2.5, textAlign:'center' }}>
            <Typography variant="caption" sx={{ display:'block', color:'text.secondary' }}>
              {demo.label}: {demo.email} / {demo.password}
            </Typography>
            <Button size="small" onClick={fillDemo} sx={{ mt:0.5, fontFamily:'Rajdhani', fontWeight:700, letterSpacing:1, fontSize:12 }}>
              FILL DEMO CREDENTIALS
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
export default Login;
