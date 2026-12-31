import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setToken, refreshAccessToken } from '../api/client';
import { useToast } from './FeedbackContext';
import SessionWarningDialog from '../components/SessionWarningDialog';
import {
  SESSION_ACTIVITY_KEY,
  SESSION_LOGOUT_KEY,
  getSessionStatus,
  getTokenExpiryMs,
  getWarningLeadMs,
  parseIdleTimeoutMs,
  shouldRefreshToken,
} from '../utils/session';

const AuthContext = createContext(null);

const ACTIVITY_EVENTS = ['pointerdown', 'mousemove', 'keydown', 'scroll', 'touchstart'];
const ACTIVITY_SYNC_INTERVAL_MS = 5000;

const IDLE_TIMEOUT_MS = parseIdleTimeoutMs(import.meta.env.VITE_SESSION_IDLE_MINUTES);
const WARNING_LEAD_MS = getWarningLeadMs(IDLE_TIMEOUT_MS);

function decodeToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

function safeRemoveStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

const LOGOUT_MESSAGES = {
  idle: {
    type: 'warning',
    title: 'Sesi berakhir',
    message: 'Sesi Anda telah berakhir karena tidak ada aktivitas. Silakan login kembali.',
  },
  token_expired: {
    type: 'warning',
    title: 'Sesi berakhir',
    message: 'Sesi Anda telah berakhir. Silakan login kembali.',
  },
  other_tab: {
    type: 'info',
    title: 'Sesi ditutup',
    message: 'Anda telah keluar dari tab lain.',
  },
};

export function AuthProvider({ children }) {
  const toast = useToast();
  const [token, setTok] = useState(null);
  const [ready, setReady] = useState(false);
  const [warningOpen, setWarningOpen] = useState(false);
  const [remainingMs, setRemainingMs] = useState(WARNING_LEAD_MS);

  const user = useMemo(() => (token ? decodeToken(token) : null), [token]);
  const permissions = useMemo(() => new Set(user?.permissions || []), [user]);
  const can = useCallback(perm => permissions.has(perm), [permissions]);

  const tokenRef = useRef(null);
  const userRef = useRef(null);
  const lastActivityRef = useRef(Date.now());
  const lastBroadcastRef = useRef(0);
  const warningOpenRef = useRef(false);
  const refreshingRef = useRef(false);
  const refreshFailedExpRef = useRef(null);

  useEffect(() => { tokenRef.current = token; }, [token]);
  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { warningOpenRef.current = warningOpen; }, [warningOpen]);

  const markActivity = useCallback((forceBroadcast = false) => {
    const now = Date.now();
    lastActivityRef.current = now;
    if (forceBroadcast || now - lastBroadcastRef.current >= ACTIVITY_SYNC_INTERVAL_MS) {
      lastBroadcastRef.current = now;
      safeSetStorage(SESSION_ACTIVITY_KEY, String(now));
    }
  }, []);

  // Hapus sesi lokal dulu agar UI langsung berpindah, beri tahu tab lain, lalu beri tahu server
  const logout = useCallback(({ reason = null, broadcast = true, callApi = true } = {}) => {
    const hadSession = Boolean(tokenRef.current);
    setToken(null);
    tokenRef.current = null;
    setTok(null);
    setWarningOpen(false);
    warningOpenRef.current = false;
    refreshFailedExpRef.current = null;
    safeRemoveStorage(SESSION_ACTIVITY_KEY);

    if (broadcast) {
      safeSetStorage(SESSION_LOGOUT_KEY, String(Date.now()));
    }
    if (callApi) {
      api.post('/api/v1/auth/logout').catch(() => {});
    }
    if (reason && hadSession) {
      const info = LOGOUT_MESSAGES[reason];
      if (info) toast[info.type](info.message, { title: info.title });
    }
  }, [toast]);

  const keepAlive = useCallback(async () => {
    markActivity(true);
    setWarningOpen(false);
    warningOpenRef.current = false;
    setRemainingMs(IDLE_TIMEOUT_MS);

    const currentUser = userRef.current;
    if (currentUser && shouldRefreshToken(currentUser, Date.now())) {
      if (refreshingRef.current) return;
      refreshingRef.current = true;
      try {
        const nextToken = await refreshAccessToken({ notifyExpired: false });
        setTok(nextToken);
        refreshFailedExpRef.current = null;
      } catch {
        logout({ reason: 'token_expired', callApi: false });
      } finally {
        refreshingRef.current = false;
      }
    }
  }, [logout, markActivity]);

  // Access token hanya hidup di memori; pulihkan sesi dari cookie refresh saat aplikasi dibuka.
  useEffect(() => {
    let cancelled = false;
    refreshAccessToken({ notifyExpired: false })
      .then(n => {
        if (cancelled) return;
        markActivity(true);
        setTok(n);
      })
      .catch(() => { if (!cancelled) setTok(null); })
      .finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, [markActivity]);

  // Refresh gagal di tengah pemakaian (dari interceptor 401): otomatis logout
  useEffect(() => {
    const onExpired = () => {
      logout({ reason: 'token_expired', callApi: false });
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  // Pantau aktivitas user, masa berlaku JWT (exp), idle timeout, dan sinkronisasi antar tab
  useEffect(() => {
    if (!token) return undefined;

    const onActivity = () => {
      // Saat dialog peringatan tampil, user harus menekan "Tetap masuk" secara eksplisit
      if (warningOpenRef.current) return;
      markActivity(false);
    };

    const checkSession = () => {
      if (!tokenRef.current) return;
      const now = Date.now();
      const currentUser = userRef.current;
      const status = getSessionStatus({
        lastActivity: lastActivityRef.current,
        tokenExpiryMs: getTokenExpiryMs(currentUser),
        idleTimeoutMs: IDLE_TIMEOUT_MS,
        warningLeadMs: WARNING_LEAD_MS,
        now,
      });

      if (status.expired) {
        logout({ reason: status.reason, callApi: true });
        return;
      }

      if (status.warning) {
        setRemainingMs(status.remainingMs);
        if (!warningOpenRef.current) setWarningOpen(true);
        return;
      }

      if (warningOpenRef.current) {
        setWarningOpen(false);
      }

      // Perpanjang access token secara senyap saat user masih aktif dan token hampir habis
      if (
        shouldRefreshToken(currentUser, now) &&
        !refreshingRef.current &&
        refreshFailedExpRef.current !== currentUser?.exp
      ) {
        refreshingRef.current = true;
        refreshAccessToken({ notifyExpired: false })
          .then(nextToken => {
            setTok(nextToken);
            refreshFailedExpRef.current = null;
          })
          .catch(() => {
            refreshFailedExpRef.current = currentUser?.exp ?? 'failed';
          })
          .finally(() => {
            refreshingRef.current = false;
          });
      }
    };

    const onStorage = e => {
      if (e.key === SESSION_LOGOUT_KEY && e.newValue) {
        logout({ reason: 'other_tab', broadcast: false, callApi: false });
      }
      if (e.key === SESSION_ACTIVITY_KEY && e.newValue) {
        const ts = Number(e.newValue);
        if (Number.isFinite(ts) && ts > lastActivityRef.current) {
          lastActivityRef.current = ts;
          checkSession();
        }
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkSession();
    };

    ACTIVITY_EVENTS.forEach(ev => window.addEventListener(ev, onActivity, { passive: true }));
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisibility);
    const timer = window.setInterval(checkSession, 1000);
    checkSession();

    return () => {
      ACTIVITY_EVENTS.forEach(ev => window.removeEventListener(ev, onActivity));
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(timer);
    };
  }, [token, logout, markActivity]);

  const login = async (username, password) => {
    const { data } = await api.post('/api/v1/auth/login', { username, password });
    refreshFailedExpRef.current = null;
    markActivity(true);
    setToken(data.data.token);
    setTok(data.data.token);
  };

  const switchCompany = async companyId => {
    const { data } = await api.post('/api/v1/auth/switch-company', { company_id: Number(companyId) });
    const nextToken = data.data.token;
    refreshFailedExpRef.current = null;
    markActivity(true);
    setToken(nextToken);
    setTok(nextToken);
    return data.data.company;
  };

  return (
    <AuthContext.Provider value={{
      token,
      user,
      ready,
      login,
      logout,
      switchCompany,
      can,
      keepAlive,
      idleTimeoutMinutes: IDLE_TIMEOUT_MS / 60000,
    }}>
      {children}
      <SessionWarningDialog
        open={Boolean(token) && warningOpen}
        remainingMs={remainingMs}
        warningLeadMs={WARNING_LEAD_MS}
        onStay={keepAlive}
        onLogout={() => logout()}
      />
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
