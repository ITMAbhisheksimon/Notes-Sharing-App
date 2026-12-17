import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
const setHeader = token => { api.defaults.headers.common.Authorization = token ? `Bearer ${token}` : undefined; };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    await SecureStore.deleteItemAsync('session');
    setHeader(null);
    setUser(null);
  };
  const signIn = async (path, values) => {
    const { data } = await api.post(path, values);
    await SecureStore.setItemAsync('session', JSON.stringify(data));
    setHeader(data.token);
    setUser(data.user);
  };

  useEffect(() => {
    const id = api.interceptors.response.use(undefined, async error => {
      if (error.response?.status === 401 && !error.config.url.includes('/auth/login')) await logout();
      return Promise.reject(error);
    });
    (async () => {
      try {
        const saved = JSON.parse(await SecureStore.getItemAsync('session'));
        if (saved) {
          setHeader(saved.token);
          setUser(saved.user);
          await api.get('/auth/profile');
        }
      } catch {
        // A 401 logs out in the interceptor. Network errors keep the saved session.
      } finally {
        setLoading(false);
      }
    })();
    return () => api.interceptors.response.eject(id);
  }, []);

  return <AuthContext.Provider value={{ user, loading, signIn, logout }}>{children}</AuthContext.Provider>;
}
