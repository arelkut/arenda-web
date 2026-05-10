import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api, type TokenResponse } from '../services/api';
import * as SecureStore from 'expo-secure-store';

interface AuthState {
  token: string | null;
  userId: number | null;
  email: string | null;
  roles: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; first_name?: string; last_name?: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAuthData();
  }, []);

  const loadAuthData = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('token');
      const storedEmail = await SecureStore.getItemAsync('email');
      const storedRoles = await SecureStore.getItemAsync('roles');
      
      if (storedToken) {
        setToken(storedToken);
        setEmail(storedEmail);
        setRoles(storedRoles ? JSON.parse(storedRoles) : []);
      }
    } catch (error) {
      console.error('Error loading auth data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuth = (data: TokenResponse) => {
    setToken(data.access_token);
    setUserId(data.user_id);
    setEmail(data.email);
    setRoles(data.roles);
  };

  const login = async (email: string, password: string) => {
    const data = await api.login(email, password);
    handleAuth(data);
  };

  const register = async (regData: { email: string; password: string; first_name?: string; last_name?: string; phone?: string }) => {
    const data = await api.register(regData);
    handleAuth(data);
  };

  const logout = async () => {
    await api.logout();
    setToken(null);
    setUserId(null);
    setEmail(null);
    setRoles([]);
  };

  return (
    <AuthContext.Provider value={{ token, userId, email, roles, isAuthenticated: !!token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
