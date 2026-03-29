async function doFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `/api/user/${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    cache: 'no-store',
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function fetchUserApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    return await doFetch<T>(endpoint, options);
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('401') || msg.includes('Authentication required') || msg.includes('expired')) {
      // Intentar refresh y reintentar
      try {
        const { useAuthStore } = await import('@/src/modules/auth/store/authStore');
        await useAuthStore.getState().refreshToken();
        return await doFetch<T>(endpoint, options);
      } catch {
        const { useAuthStore } = await import('@/src/modules/auth/store/authStore');
        useAuthStore.getState().logout();
        throw new Error('Session expired');
      }
    }
    throw error;
  }
}
