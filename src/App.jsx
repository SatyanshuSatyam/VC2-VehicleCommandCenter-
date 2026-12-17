import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FleetProvider } from './context/FleetContext';
import Layout       from './components/layout/Layout';
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Analytics    from './pages/Analytics';
import Vehicles     from './pages/Vehicles';
import Drivers      from './pages/Drivers';
import Clients      from './pages/Clients';
import Bookings     from './pages/Bookings';
import Trips        from './pages/Trips';
import Expenses     from './pages/Expenses';
import EMIPayments  from './pages/EMIPayments';
import Payments     from './pages/Payments';
import ServiceReminders from './pages/ServiceReminders';
import DriverScreen from './pages/DriverScreen';
import Support      from './pages/Support';

const theme = createTheme({
  palette: { primary: { main:'#1a3a6b' }, secondary: { main:'#e63946' } },
  typography: { fontFamily:'"DM Sans", sans-serif' },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform:'none', fontWeight:600 } } },
  },
});

const Guard = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Toaster position="top-right" toastOptions={{ duration:3000, style:{ fontFamily:'DM Sans' } }} />
      <AuthProvider>
        <FleetProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/*" element={
                <Guard>
                  <Layout>
                    <Routes>
                      <Route path="/"         element={<Dashboard />} />
                      <Route path="/vehicles" element={<Vehicles />} />
                      <Route path="/analytics" element={<Analytics />} />
                      <Route path="/drivers"  element={<Drivers />} />
                      <Route path="/clients"  element={<Clients />} />
                      <Route path="/bookings" element={<Bookings />} />
                      <Route path="/trips"    element={<Trips />} />
                      <Route path="/expenses" element={<Expenses />} />
                      <Route path="/emi"      element={<EMIPayments />} />
                      <Route path="/payments" element={<Payments />} />
                      <Route path="/reminders" element={<ServiceReminders />} />
                      <Route path="/driver"   element={<DriverScreen />} />
                      <Route path="/support"  element={<Support />} />
                      <Route path="*"         element={<Navigate to="/" replace />} />
                    </Routes>
                  </Layout>
                </Guard>
              } />
            </Routes>
          </BrowserRouter>
        </FleetProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
