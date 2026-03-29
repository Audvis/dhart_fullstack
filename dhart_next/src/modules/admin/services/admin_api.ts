import { useAuthStore } from '@/src/modules/auth/store/authStore';

export async function fetchAdminApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `/api/admin/${endpoint}`;
  const token = useAuthStore.getState().token;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: 'no-store',
  });

  // Si recibimos 401, intentar refrescar el token y reintentar
  if (response.status === 401) {
    try {
      await useAuthStore.getState().refreshToken();
      const newToken = useAuthStore.getState().token;

      if (!newToken) {
        throw new Error('Session expired');
      }

      const retryResponse = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${newToken}`,
          ...options.headers,
        },
        cache: 'no-store',
      });

      if (!retryResponse.ok) {
        const errorData = await retryResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Error: ${retryResponse.status} ${retryResponse.statusText}`,
        );
      }

      return retryResponse.json();
    } catch {
      useAuthStore.getState().logout();
      throw new Error('Session expired. Please log in again.');
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}
