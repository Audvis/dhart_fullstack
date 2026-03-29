import { create } from 'zustand';
import { type User, type LoginCredentials, type RegisterCredentials } from '../types/auth';
import * as authService from '../services/auth_service';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;

  // Actions
  setHasHydrated: (hydrated: boolean) => void;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  refreshUser: () => Promise<void>;
  refreshToken: () => Promise<void>;
  initialize: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthStore>()((set, get) => ({
  user: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
  hasHydrated: false,

  setHasHydrated: (hydrated: boolean) => {
    set({ hasHydrated: hydrated });
  },

  login: async (credentials: LoginCredentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(credentials);
      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      set({
        error: errorMessage,
        isLoading: false,
        isAuthenticated: false,
      });
      throw error;
    }
  },

  register: async (credentials: RegisterCredentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(credentials);
      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      set({
        error: errorMessage,
        isLoading: false,
        isAuthenticated: false,
      });
      throw error;
    }
  },

  logout: () => {
    // Limpiar las cookies HttpOnly del backend
    authService.logoutService().catch(() => {});
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },

  refreshUser: async () => {
    set({ isLoading: true });
    try {
      const user = await authService.getCurrentUser();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch {
      get().logout();
      set({ isLoading: false });
    }
  },

  refreshToken: async () => {
    try {
      const { user } = await authService.refreshAccessToken();
      set({ user, isAuthenticated: true });
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 401) {
        get().logout();
      }
    }
  },

  initialize: async () => {
    set({ isLoading: true });
    try {
      const user = await authService.getCurrentUser();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        hasHydrated: true,
      });
      return;
    } catch {
      try {
        const { user } = await authService.refreshAccessToken();
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
          hasHydrated: true,
        });
        return;
      } catch {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          hasHydrated: true,
        });
        return;
      }
    }
  },

  updateProfile: async (data: Partial<User>) => {
    const { user } = get();
    if (!user) {
      throw new Error('Not authenticated');
    }

    set({ isLoading: true, error: null });
    try {
      const updatedUser = await authService.updateUserProfile(user.id, data);
      set({
        user: updatedUser,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Update failed';
      set({
        error: errorMessage,
        isLoading: false,
      });
      throw error;
    }
  },
}));
