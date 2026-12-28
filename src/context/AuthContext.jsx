import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setToken, refreshAccessToken } from '../api/client';
import { useToast } from './FeedbackContext';

const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setTok] = useState(null);
  const [ready, setReady] = useState(false);
  const user = token ? decodeToken(token) : null;
  const permissions = new Set(user?.permissions || []);
  const can = perm => permissions.has(perm);

  // Access token hanya hidup di memori; pulihkan sesi dari cookie refresh saat aplikasi dibuka.
  useEffect(() => {
    let cancelled = false;
    refreshAccessToken({ notifyExpired: false })
      .then(n => { if (!cancelled) setTok(n); })
      .catch(() => { if (!cancelled) setTok(null); })
      .finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);

  // Refresh gagal di tengah pemakaian: kembali ke login dengan pemberitahuan
  useEffect(() => {
    const onExpired = () => {
      setTok(null);
      toast.warning('Sesi Anda telah berakhir. Silakan login kembali.', { title: 'Sesi berakhir' });
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [toast]);

  const login = async (username, password) => {
    const { data } = await api.post('/api/v1/auth/login', { username, password });
    setToken(data.data.token);
    setTok(data.data.token);
  };

  // Hapus sesi lokal dulu agar UI langsung berpindah, lalu beri tahu server
  const logout = useCallback(() => {
    setToken(null);
    setTok(null);
    api.post('/api/v1/auth/logout').catch(() => { });
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, ready, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);