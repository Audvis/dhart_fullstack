export async function fetchAdminApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `/api/admin/${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    cache: 'no-store',
    credentials: 'include',
  });

  // Si recibimos 401, intentar renovar la sesion y reintentar
  if (response.status === 401) {
    try {
      const { useAuthStore } = await import('@/src/modules/auth/store/authStore');
      await useAuthStore.getState().refreshToken();

      const retryResponse = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        cache: 'no-store',
        credentials: 'include',
      });

      if (!retryResponse.ok) {
        const errorData = await retryResponse.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Error: ${retryResponse.status} ${retryResponse.statusText}`,
        );
      }

      return retryResponse.json();
    } catch {
      const { useAuthStore } = await import('@/src/modules/auth/store/authStore');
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
