'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/src/modules/auth/store/authStore';

export function useAdminAuth() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  const isAdmin = user?.roles?.includes('administrator') ?? false;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    } else if (!isLoading && isAuthenticated && !isAdmin) {
      router.push('/');
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  return { user, isAdmin, isLoading, isAuthenticated };
}
