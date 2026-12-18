import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext(null);
const TOKEN_KEY = 'learnhub_token';
const USER_KEY = 'learnhub_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem(USER_KEY) || 'null'));
  const [loading, setLoading] = useState(true);

  const saveSession = ({ token, user: u }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // On first load, check that the stored token is still valid
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then((u) => {
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setUser(u);
      })
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  // The Axios interceptor fires this event when the server rejects the token
  useEffect(() => {
    window.addEventListener('learnhub:logout', logout);
    return () => window.removeEventListener('learnhub:logout', logout);
  }, [logout]);

  const login = async (credentials) => saveSession(await authService.login(credentials));
  const register = async (data) => saveSession(await authService.register(data));

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
