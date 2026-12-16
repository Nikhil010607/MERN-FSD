import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setUnauthorizedHandler } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUser(null);
      setSessionMessage(message);
    });
    authApi.me()
      .then(({ data }) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    sessionMessage,
    clearSessionMessage: () => setSessionMessage(''),
    login: async (payload) => {
      const { data } = await authApi.login(payload);
      setUser(data);
      return data;
    },
    register: (payload) => authApi.register(payload),
    logout: async () => {
      try { await authApi.logout(); } finally { setUser(null); }
    },
    reloadUser: async () => {
      const { data } = await authApi.me();
      setUser(data);
    },
  }), [loading, sessionMessage, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
