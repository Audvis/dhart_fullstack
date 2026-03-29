import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { type User, type LoginCredentials, type RegisterCredentials } from '../types/auth';
import * as authService from '../services/auth_service';

interface AuthStore {
  user: User | null;
  token: string | null;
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

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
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
            token: response.token,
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
            token: response.token,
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
        // Limpiar el httpOnly cookie del backend
        authService.logoutService().catch(() => {});
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      clearError: () => {
        set({ error: null });
      },

      refreshUser: async () => {
        const { token } = get();
        if (!token) {
          return;
        }

        set({ isLoading: true });
        try {
          const user = await authService.getCurrentUser(token);
          set({
            user,
            isLoading: false,
          });
        } catch {
          // Si falla, el token puede ser invalido, hacer logout
          get().logout();
          set({ isLoading: false });
        }
      },

      refreshToken: async () => {
        try {
          const { token, user } = await authService.refreshAccessToken();
          set({ token, user, isAuthenticated: true });
        } catch (error) {
          const status = (error as { status?: number }).status;
          if (status === 401) {
            // Token expirado o invalido: cerrar sesion
            get().logout();
          }
          // Para errores de red o servidor, conservar el usuario en localStorage
          // para no interrumpir la sesion por un problema temporal
        }
      },

      initialize: async () => {
        const { isAuthenticated, token } = get();
        set({ isLoading: true });

        // Si el estado persistido dice autenticado pero no hay token en memoria
        // (sucede tras recargar la pagina porque token no se persiste)
        if (isAuthenticated && !token) {
          await get().refreshToken();
        }

        set({ isLoading: false });
      },

      updateProfile: async (data: Partial<User>) => {
        const { token, user } = get();
        if (!token || !user) {
          throw new Error('Not authenticated');
        }

        set({ isLoading: true, error: null });
        try {
          const updatedUser = await authService.updateUserProfile(token, user.id, data);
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
    }),
    {
      name: 'dhart-auth-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      // Solo persistir user e isAuthenticated (token se mantiene solo en memoria)
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
