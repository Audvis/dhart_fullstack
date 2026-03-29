"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';

/**
 * Hook to require authentication
 * Redirects to login if not authenticated
 */
export function useRequireAuth(redirectTo: string = '/auth/login') {
  const router = useRouter();
  const { isAuthenticated, isLoading, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (hasHydrated && !isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [hasHydrated, isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading: isLoading || !hasHydrated };
}

/**
 * Hook to redirect authenticated users
 * Useful for login/register pages
 */
export function useRedirectIfAuthenticated(redirectTo: string = '/shop') {
  const router = useRouter();
  const { isAuthenticated, isLoading, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (hasHydrated && !isLoading && isAuthenticated) {
      router.push(redirectTo);
    }
  }, [hasHydrated, isAuthenticated, isLoading, router, redirectTo]);

  return { isAuthenticated, isLoading: isLoading || !hasHydrated };
}

/**
 * Hook to get current authentication state
 */
export function useAuth() {
  const authStore = useAuthStore();

  return {
    user: authStore.user,
    isAuthenticated: authStore.isAuthenticated,
    isLoading: authStore.isLoading || !authStore.hasHydrated,
    error: authStore.error,
    login: authStore.login,
    register: authStore.register,
    logout: authStore.logout,
    clearError: authStore.clearError,
    refreshUser: authStore.refreshUser,
    updateProfile: authStore.updateProfile,
  };
}
