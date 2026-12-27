import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => JSON.parse(localStorage.getItem('cms_admin') || 'null'));
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('cms_token', data.data.token);
    localStorage.setItem('cms_admin', JSON.stringify(data.data.admin));
    setAdmin(data.data.admin);
    return data.data.admin;
  };
  const logout = () => {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_admin');
    setAdmin(null);
  };
  const value = useMemo(() => ({ admin, login, logout }), [admin]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
