import * as SecureStore from 'expo-secure-store';

const API_BASE = 'http://localhost:8000/api';

export interface PropertyMedia {
  media_id: number;
  media_type: string;
  file_path: string;
  is_main: boolean;
}

export interface Property {
  property_id: number;
  landlord_id: number;
  title: string;
  description: string | null;
  address: string;
  city: string;
  district: string | null;
  property_type: string;
  area: string;
  rooms: number | null;
  floor: number | null;
  total_floors: number | null;
  price: string;
  is_active: boolean;
  created_date: string | null;
  status_id: number;
  media: PropertyMedia[];
}

export interface PropertyList {
  items: Property[];
  total: number;
  page: number;
  size: number;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  email: string;
  roles: string[];
}

export interface UserInfo {
  user_id: number;
  email: string;
  phone: string | null;
  registration_date: string | null;
  is_active: boolean;
  roles: string[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = await SecureStore.getItemAsync('token');
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  async getProperties(params?: Record<string, string>): Promise<PropertyList> {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<PropertyList>(`/properties${query}`);
  },

  async getProperty(id: number): Promise<Property> {
    return request<Property>(`/properties/${id}`);
  },

  async login(email: string, password: string): Promise<TokenResponse> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: response.statusText }));
      throw new Error(err.detail || 'Ошибка входа');
    }
    const data = await response.json();
    await SecureStore.setItemAsync('token', data.access_token);
    await SecureStore.setItemAsync('email', data.email);
    await SecureStore.setItemAsync('roles', JSON.stringify(data.roles));
    return data;
  },

  async register(regData: {
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }): Promise<TokenResponse> {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regData),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ detail: response.statusText }));
      throw new Error(err.detail || 'Ошибка регистрации');
    }
    const data = await response.json();
    await SecureStore.setItemAsync('token', data.access_token);
    await SecureStore.setItemAsync('email', data.email);
    await SecureStore.setItemAsync('roles', JSON.stringify(data.roles));
    return data;
  },

  async getMe(): Promise<UserInfo> {
    const token = await SecureStore.getItemAsync('token');
    if (!token) throw new Error('Не авторизован');
    return request<UserInfo>(`/auth/me?token=${token}`);
  },

  async logout(): Promise<void> {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('email');
    await SecureStore.deleteItemAsync('roles');
  },

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync('token');
  },

  async getEmail(): Promise<string | null> {
    return SecureStore.getItemAsync('email');
  },

  async getRoles(): Promise<string[]> {
    const rolesStr = await SecureStore.getItemAsync('roles');
    return rolesStr ? JSON.parse(rolesStr) : [];
  },
};
