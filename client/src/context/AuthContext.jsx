import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { authService } from '../services/authService.js';
import { tokenStore } from '../services/api.js';
import { useToast } from '../hooks/useToast.js';

export const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const userRef = useRef(null);
  const toast = useToast();

  const applyUser = useCallback((nextUser) => {
    userRef.current = nextUser;
    setUser(nextUser);
  }, []);

  // Restore the session on a full page reload using the stored JWT.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!tokenStore.get()) {
        setInitializing(false);
        return;
      }

      try {
        const currentUser = await authService.getMe();
        if (active) applyUser(currentUser);
      } catch {
        tokenStore.clear();
        if (active) applyUser(null);
      } finally {
        if (active) setInitializing(false);
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, [applyUser]);

  // React to expired/revoked tokens flagged by the Axios interceptor.
  useEffect(() => {
    const handleUnauthorized = () => {
      const hadSession = Boolean(userRef.current);
      tokenStore.clear();
      applyUser(null);
      if (hadSession) {
        toast.error('Your session has expired. Please log in again.');
      }
    };

    window.addEventListener('taskflow:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
  }, [applyUser, toast]);

  const login = useCallback(
    async (credentials) => {
      const { token, user: loggedInUser } = await authService.login(credentials);
      tokenStore.set(token);
      applyUser(loggedInUser);
      return loggedInUser;
    },
    [applyUser]
  );

  const register = useCallback(
    async (payload) => {
      const { token, user: createdUser } = await authService.register(payload);
      tokenStore.set(token);
      applyUser(createdUser);
      return createdUser;
    },
    [applyUser]
  );

  const logout = useCallback(() => {
    tokenStore.clear();
    applyUser(null);
  }, [applyUser]);

  const updateUser = useCallback(
    (updatedFields) => {
      applyUser({ ...userRef.current, ...updatedFields });
    },
    [applyUser]
  );

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateUser,
    }),
    [user, initializing, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
