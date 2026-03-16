import {
  User,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
} from '../types/auth';
import logger from '@/src/lib/logger';

interface WPLoginResponse {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  display_name: string;
  roles: string[];
  avatar: string;
}

function transformLoginResponse(wpUser: WPLoginResponse): User {
  return {
    id: wpUser.id,
    username: wpUser.username,
    email: wpUser.email,
    firstName: wpUser.first_name,
    lastName: wpUser.last_name,
    displayName: wpUser.display_name,
    avatar: wpUser.avatar,
    roles: wpUser.roles,
  };
}

/**
 * Login with WordPress via custom endpoint
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Authentication failed' }));
      throw new Error(errorData.error || 'Invalid username or password');
    }

    const wpUser: WPLoginResponse = await response.json();
    const user = transformLoginResponse(wpUser);

    // Store base64 credentials as token for session validation
    const token = btoa(`${credentials.username}:${credentials.password}`);

    return { token, user };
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
 * Get current user information by validating stored credentials
 */
export async function getCurrentUser(token: string): Promise<User> {
  try {
    const decoded = atob(token);
    const [username, ...passwordParts] = decoded.split(':');
    const password = passwordParts.join(':');

    const response = await fetch('/api/auth/me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user information');
    }

    const wpUser: WPLoginResponse = await response.json();
    return transformLoginResponse(wpUser);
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
  data: Partial<User>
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
 * Verify if token (stored credentials) is still valid
 */
export async function verifyToken(token: string): Promise<boolean> {
  try {
    const decoded = atob(token);
    const [username, ...passwordParts] = decoded.split(':');
    const password = passwordParts.join(':');

    const response = await fetch('/api/auth/me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    return response.ok;
  } catch {
    return false;
  }
}
