import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser, Role } from '@/types';
import api from '@/lib/api';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  getPortalHome: (role?: Role) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('shms_token');
    const savedUser = localStorage.getItem('shms_user');
    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('shms_token');
        localStorage.removeItem('shms_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (authUser: AuthUser) => {
    localStorage.setItem('shms_token', authUser.token);
    localStorage.setItem('shms_user', JSON.stringify(authUser));
    setUser(authUser);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    }
    localStorage.removeItem('shms_token');
    localStorage.removeItem('shms_user');
    setUser(null);
  };

  const getPortalHome = (role?: Role) => {
    const r = role || user?.role;
    if (r === 'ROLE_PATIENT') return '/patient/dashboard';
    if (r === 'ROLE_DOCTOR') return '/doctor/dashboard';
    if (r === 'ROLE_SUPER_ADMIN') return '/admin/dashboard';
    return '/login';
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, getPortalHome }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
