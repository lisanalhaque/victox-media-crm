import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';
import { TOKEN_STORAGE_KEY } from '../constants';

const AuthContext = createContext(null);

/**
 * Holds the logged-in user for the whole app.
 * On first load, if a token is saved we ask the API who it belongs to (/auth/me),
 * so a page refresh keeps the user logged in.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  // Restore session once on startup
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_STORAGE_KEY)) {
      setIsCheckingSession(false);
      return;
    }
    authApi
      .me()
      .then((response) => setUser(response.data))
      .catch(() => logout())
      .finally(() => setIsCheckingSession(false));
  }, [logout]);

  // The Axios interceptor fires this event when the token expires
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const response = await authApi.login(credentials);
    localStorage.setItem(TOKEN_STORAGE_KEY, response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }, []);

  // useMemo: consumers re-render only when the user or loading state changes
  const value = useMemo(
    () => ({ user, isAdmin: user?.role === 'admin', isCheckingSession, login, logout }),
    [user, isCheckingSession, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
