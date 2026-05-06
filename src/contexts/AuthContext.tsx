import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import { clearClientAuth, redirectToLogin } from '../lib/authClient';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  initializing: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    clearClientAuth();
    setToken(null);
    setUser(null);
    redirectToLogin();
  };

  // Validate stored token on mount by calling /auth/me
  useEffect(() => {
    let mounted = true;
    const validate = async () => {
      if (!token) {
        if (mounted) setInitializing(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        if (mounted) setUser(data);
      } catch (err) {
        clearClientAuth();
        if (mounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) setInitializing(false);
      }
    };
    validate();
    return () => { mounted = false; };
  }, []); // run once on mount

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, initializing }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
