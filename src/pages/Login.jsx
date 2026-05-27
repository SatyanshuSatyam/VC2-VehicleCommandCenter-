import { useState } from 'react';
import { Box, Card, CardContent, TextField, Button, Typography, CircularProgress, Alert } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email:'', password:'' });
  const [busy, setBusy] = useState(false);
  const [err,  setErr]  = useState('');

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await login(form); nav('/'); }
    catch (ex) { setErr(ex.response?.data?.message || 'Login failed'); }
    finally { setBusy(false); }
  };

  return (
    <Box sx={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(135deg, var(--vc2-navy) 0%, var(--vc2-blue) 100%)' }}>
      <Card sx={{ width:420, borderRadius:3, boxShadow:'0 24px 64px rgba(0,0,0,0.35)' }}>
        <CardContent sx={{ p:5 }}>
          <Box sx={{ textAlign:'center', mb:4 }}>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:700, fontSize:32, color:'var(--vc2-navy)', letterSpacing:2 }}>
              VC2
            </Typography>
            <Typography sx={{ fontFamily:'Rajdhani', fontWeight:600, fontSize:14, color:'var(--vc2-accent)', letterSpacing:3, textTransform:'uppercase' }}>
              Vehicle Command Center
            </Typography>
          </Box>
          {err && <Alert severity="error" sx={{ mb:2 }}>{err}</Alert>}
          <form onSubmit={submit}>
            <TextField fullWidth label="Email Address" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} margin="normal" required size="small" />
            <TextField fullWidth label="Password" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} margin="normal" required size="small" />
            <Button fullWidth type="submit" variant="contained" sx={{ mt:3, py:1.5, bgcolor:'var(--vc2-navy)', fontFamily:'Rajdhani', fontWeight:700, fontSize:15, letterSpacing:1.5, '&:hover':{ bgcolor:'var(--vc2-blue)' } }} disabled={busy}>
              {busy ? <CircularProgress size={22} color="inherit" /> : 'SIGN IN'}
            </Button>
          </form>
          <Typography variant="caption" sx={{ display:'block', textAlign:'center', mt:2.5, color:'text.secondary' }}>
            Admin: admin@vc2fleet.com / Admin@123
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};
export default Login;
