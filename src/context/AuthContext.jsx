import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sr_token');
    if (!token) return setLoading(false);
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem('sr_token'))
      .finally(() => setLoading(false));
  }, []);

  const handle = (r) => {
    localStorage.setItem('sr_token', r.data.token);
    setUser(r.data.user);
    return r.data.user;
  };

  const login = (email, password) => api.post('/auth/login', { email, password }).then(handle);
  const register = (data) => api.post('/auth/register', data).then(handle);
  const logout = () => { localStorage.removeItem('sr_token'); setUser(null); };

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const homeFor = (role) =>
  ({ citizen: '/dashboard', volunteer: '/dashboard', responder: '/responder', coordinator: '/incidents', admin: '/analytics' }[role] || '/login');
