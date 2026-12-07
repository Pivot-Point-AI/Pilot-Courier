'use client';
import { create } from 'zustand';
import { authApi } from './api';
import { clearBrowserSession, clearLogin } from './session-cleanup';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  savedAddresses?: any[];
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** False until the saved login (if any) has been checked with the server, so pages do not act on a half-loaded user. */
  authReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  /** The server rejected the login (expired or removed): forget it, keep the person's drafts. */
  handleUnauthorized: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('pc_token') : null,
  isLoading: false,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('pc_token') : false,
  authReady: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const { data } = await authApi.login({ email, password });
      localStorage.setItem('pc_token', data.token);
      localStorage.setItem('pc_user', JSON.stringify(data.user));
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  register: async (formData) => {
    set({ isLoading: true });
    try {
      const { data } = await authApi.register(formData);
      localStorage.setItem('pc_token', data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: () => {
    clearBrowserSession();
    set({ user: null, token: null, isAuthenticated: false, authReady: true });
  },

  handleUnauthorized: () => {
    clearLogin();
    set({ user: null, token: null, isAuthenticated: false, authReady: true });
  },

  fetchMe: async () => {
    try {
      const { data } = await authApi.getMe();
      set({ user: data.user, isAuthenticated: true, authReady: true });
    } catch (err: any) {
      // Only a rejected login ends the session. A network hiccup must not sign anyone out.
      if (err?.response?.status === 401) get().handleUnauthorized();
      else set({ authReady: true });
    }
  },
}));
