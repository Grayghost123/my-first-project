import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI } from '../api/authAPI';
import { getStoredAuth, setStoredAuth } from '../lib/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => getStoredAuth());
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      if (!session?.token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const response = await authAPI.me();
        const nextSession = {
          token: session.token,
          user: response.user
        };
        setSession(nextSession);
        setStoredAuth(nextSession);
      } catch (error) {
        setSession(null);
        setStoredAuth(null);
      } finally {
        setIsBootstrapping(false);
      }
    };

    bootstrap();
  }, []);

  const persistSession = (nextSession) => {
    setSession(nextSession);
    setStoredAuth(nextSession);
  };

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    persistSession(response);
    return response;
  };

  const signup = async (payload) => {
    const response = await authAPI.signup(payload);
    persistSession(response);
    return response;
  };

  const logout = async () => {
    try {
      if (session?.token) {
        await authAPI.logout();
      }
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      persistSession(null);
    }
  };

  const refreshUser = async () => {
    if (!session?.token) return null;
    const response = await authAPI.me();
    const nextSession = {
      token: session.token,
      user: response.user
    };
    persistSession(nextSession);
    return response.user;
  };

  const value = useMemo(() => ({
    token: session?.token || null,
    user: session?.user || null,
    isAuthenticated: Boolean(session?.token),
    isBootstrapping,
    login,
    signup,
    logout,
    refreshUser
  }), [session, isBootstrapping]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
