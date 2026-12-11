import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getMe, login as loginRequest, register as registerRequest } from '../api/auth.js';
import { setFlash } from '../lib/flash.js';
import { clearToken, getToken, setToken } from '../lib/token.js';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'unauthenticated'));

  useEffect(() => {
    const token = getToken();

    if (!token) {
      return undefined;
    }

    let cancelled = false;

    getMe()
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) return;
        clearToken();
        queryClient.clear();
        setUser(null);
        setStatus('unauthenticated');
      });

    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearToken();
      queryClient.clear();
      setUser(null);
      setStatus('unauthenticated');
      setFlash('Your session expired. Log in again to continue.');
    };

    window.addEventListener('jobtrail:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('jobtrail:unauthorized', handleUnauthorized);
  }, [queryClient]);

  const login = async (credentials) => {
    const data = await loginRequest(credentials);
    setToken(data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    setToken(data.token);
    setUser(data.user);
    setStatus('authenticated');
    return data.user;
  };

  const logout = () => {
    clearToken();
    queryClient.clear();
    setUser(null);
    setStatus('unauthenticated');
  };

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
