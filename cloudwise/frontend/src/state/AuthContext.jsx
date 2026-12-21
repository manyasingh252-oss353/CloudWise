import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredToken, setStoredToken } from '../utils/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));
  const [authError, setAuthError] = useState('');

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const applySession = useCallback((nextToken, nextUser) => {
    setStoredToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setAuthError('');
  }, []);

  // Validate an existing stored JWT on initial load.
  useEffect(() => {
    let active = true;
    const existingToken = getStoredToken();

    if (!existingToken) {
      setLoading(false);
      return undefined;
    }

    (async () => {
      try {
        const res = await apiFetch('/api/auth/me', { token: existingToken });
        if (!active) return;
        if (res.ok && res.data?.user) {
          setUser(res.data.user);
          setToken(existingToken);
        } else {
          clearSession();
        }
      } catch {
        if (!active) return;
        clearSession();
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (email, password) => {
      setAuthError('');
      try {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          token: null,
          body: JSON.stringify({ email, password })
        });
        if (!res.ok || !res.data?.token || !res.data?.user) {
          const message =
            res.data?.error || 'Invalid email or password. Please check your credentials and try again.';
          setAuthError(message);
          return { ok: false, error: message };
        }
        applySession(res.data.token, res.data.user);
        return { ok: true, user: res.data.user };
      } catch {
        const message = 'Unable to reach the CloudWise authentication server. Please try again.';
        setAuthError(message);
        return { ok: false, error: message };
      }
    },
    [applySession]
  );

  const loginAsEvaluator = useCallback(async () => {
    setAuthError('');
    try {
      const res = await apiFetch('/api/auth/evaluator-login', {
        method: 'POST',
        token: null
      });
      if (!res.ok || !res.data?.token || !res.data?.user) {
        const message =
          res.data?.error || 'Unable to sign in as Test Evaluator. Please contact the administrator.';
        setAuthError(message);
        return { ok: false, error: message };
      }
      applySession(res.data.token, res.data.user);
      return { ok: true, user: res.data.user };
    } catch {
      const message = 'Unable to reach the CloudWise authentication server. Please try again.';
      setAuthError(message);
      return { ok: false, error: message };
    }
  }, [applySession]);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if the network call fails.
    } finally {
      clearSession();
      setAuthError('');
    }
  }, [clearSession]);

  const value = {
    user,
    token,
    loading,
    authError,
    setAuthError,
    isAuthenticated: Boolean(user && token),
    isEvaluator: user?.role === 'evaluator',
    isAdmin: user?.role === 'admin',
    login,
    loginAsEvaluator,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
