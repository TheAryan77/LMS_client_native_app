import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { authAPI, setAuthToken } from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,

  login: async (email, password) => {
    const response = await authAPI.login(email, password);
    const { token } = response.data;
    
    await AsyncStorage.setItem('token', token);
    setAuthToken(token);
    
    const userResponse = await authAPI.getMe();
    set({ token, user: userResponse.data, isLoading: false });
  },

  register: async (data) => {
    await authAPI.register(data);
  },

  logout: async () => {
    await AsyncStorage.removeItem('token');
    setAuthToken(null);
    set({ user: null, token: null });
  },

  loadUser: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setAuthToken(token);
        const response = await authAPI.getMe();
        set({ user: response.data, token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  refreshUser: async () => {
    const response = await authAPI.getMe();
    set({ user: response.data });
  },
}));
