import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const Ctx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('vc2_token');
    if (token) {
      authService.getMe().then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('vc2_token'))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (creds) => {
    const r = await authService.login(creds);
    localStorage.setItem('vc2_token', r.data.token);
    setUser(r.data.user);
    return r.data;
  };
  const logout = () => { localStorage.removeItem('vc2_token'); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>{children}</Ctx.Provider>;
};

export const useAuth = () => useContext(Ctx);
