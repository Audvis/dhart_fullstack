import {
  type User,
  type LoginCredentials,
  type RegisterCredentials,
  type AuthResponse,
} from '../types/auth';
import logger from '@/src/lib/logger';

/**
 * Login via JWT endpoint.
 * El backend retorna { accessToken, user } y setea un httpOnly cookie con el refresh token.
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Authentication failed' }));
      throw new Error(errorData.error || 'Invalid username or password');
    }

    const data = await response.json();
    return { token: data.accessToken, user: data.user };
  } catch (error) {
    logger.error('Login error:', error);
    throw error instanceof Error ? error : new Error('Login failed');
  }
}

/**
 * Register a new user with WordPress/WooCommerce
 */
export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: credentials.username,
        email: credentials.email,
        password: credentials.password,
        first_name: credentials.firstName || '',
        last_name: credentials.lastName || '',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(errorData.error || 'Failed to create account');
    }

    // After successful registration, automatically log in
    return await login({
      username: credentials.username,
      password: credentials.password,
    });
  } catch (error) {
    logger.error('Registration error:', error);
    throw error instanceof Error ? error : new Error('Registration failed');
  }
}

/**
 * Obtener informacion del usuario actual verificando el access token
 */
export async function getCurrentUser(token: string): Promise<User> {
  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user information');
    }

    return await response.json();
  } catch (error) {
    logger.error('Get current user error:', error);
    throw error instanceof Error ? error : new Error('Failed to get user information');
  }
}

/**
 * Update user profile via WooCommerce API
 */
export async function updateUserProfile(
  token: string,
  userId: number,
  data: Partial<User>,
): Promise<User> {
  try {
    const response = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: userId,
        data,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Update failed' }));
      throw new Error(errorData.error || 'Failed to update profile');
    }

    const customer = await response.json();
    return {
      id: customer.id,
      username: customer.username,
      email: customer.email,
      firstName: customer.first_name,
      lastName: customer.last_name,
      displayName: `${customer.first_name} ${customer.last_name}`.trim(),
      avatar: customer.avatar_url,
      roles: customer.role ? [customer.role] : [],
    };
  } catch (error) {
    logger.error('Update profile error:', error);
    throw error instanceof Error ? error : new Error('Failed to update profile');
  }
}

/**
 * Verificar si el access token sigue siendo valido
 */
export async function verifyToken(token: string): Promise<boolean> {
  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Refrescar el access token usando el httpOnly refresh cookie
 */
export async function refreshAccessToken(): Promise<{ token: string; user: User }> {
  const response = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) {
    const err = new Error('Refresh failed') as Error & { status: number };
    err.status = response.status;
    throw err;
  }
  const data = await response.json();
  return { token: data.accessToken, user: data.user };
}

/**
 * Cerrar sesion y limpiar el httpOnly refresh cookie
 */
export async function logoutService(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}
