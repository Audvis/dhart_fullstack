import { useAuthStore } from '@/src/modules/auth/store/authStore';

async function doFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `/api/user/${endpoint}`;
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

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function fetchUserApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    return await doFetch<T>(endpoint, options);
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('401') || msg.includes('Authentication required') || msg.includes('expired')) {
      // Intentar refresh y reintentar
      try {
        await useAuthStore.getState().refreshToken();
        return await doFetch<T>(endpoint, options);
      } catch {
        useAuthStore.getState().logout();
        throw new Error('Session expired');
      }
    }
    throw error;
  }
}
