import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as authApi from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import { getToken, saveToken, removeToken } from '../storage/tokenStorage';

const USER_KEY = 'offlinenotes:user';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const clearSession = useCallback(async () => {
    await removeToken();
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
  }, [clearSession]);

  // Restore the session when the app starts (persistent login)
  useEffect(() => {
    (async () => {
      try {
        const token = await getToken();
        if (!token) return;

        // Show the cached user immediately so the app also opens while offline
        const cached = await AsyncStorage.getItem(USER_KEY);
        if (cached) setUser(JSON.parse(cached));

        try {
          const fresh = await authApi.me();
          setUser(fresh);
          await AsyncStorage.setItem(USER_KEY, JSON.stringify(fresh));
        } catch (e) {
          // 401 is handled by the interceptor. A network error keeps the cached session.
        }
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  const startSession = async ({ token, user: u }) => {
    await saveToken(token);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  };

  const login = async (credentials) => startSession(await authApi.login(credentials));
  const register = async (payload) => startSession(await authApi.register(payload));

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // offline logout: still remove the token locally
    }
    await clearSession();
  };

  const value = useMemo(() => ({ user, booting, login, register, logout }), [user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
