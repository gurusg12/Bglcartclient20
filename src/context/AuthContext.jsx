import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState(null);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await api.get('/auth/status');
      setAuthStatus(res.data.data);
    } catch {
      // Keep previous status
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data);
      return res.data.data;
    } catch {
      setUser(null);
      setAuthToken(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
    refreshUser();
  }, [refreshStatus, refreshUser]);

  const applySession = useCallback((payload) => {
    setAuthToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    return applySession(res.data.data);
  }, [applySession]);

  const registerCustomer = useCallback(async (data) => {
    const res = await api.post('/auth/register', data);
    return applySession(res.data.data);
  }, [applySession]);

  const registerSeller = useCallback(async (data) => {
    const res = await api.post('/auth/register-seller', data);
    return applySession(res.data.data);
  }, [applySession]);

  const setupAdmin = useCallback(async (data) => {
    const res = await api.post('/auth/setup-admin', data);
    const u = applySession(res.data.data);
    await refreshStatus();
    return u;
  }, [applySession, refreshStatus]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continue clearing local auth state
    }
    setAuthToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authStatus,
        isAuthenticated: Boolean(user),
        login,
        registerCustomer,
        registerSeller,
        setupAdmin,
        logout,
        refreshUser,
        refreshStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
