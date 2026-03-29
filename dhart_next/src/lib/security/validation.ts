/**
 * Input validation utilities for API routes
 * Provides type-safe validation and sanitization
 */

/**
 * Validate and sanitize integer input
 * @param value - The value to validate
 * @param defaultValue - Default value if validation fails
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @returns Validated integer
 */
export function validateInteger(
  value: string | null | undefined,
  defaultValue: number,
  min?: number,
  max?: number,
): number {
  if (!value) {
    return defaultValue;
  }

  const parsed = parseInt(value, 10);

  // Check if parsing resulted in a valid number
  if (isNaN(parsed)) {
    return defaultValue;
  }

  // Apply min constraint
  if (min !== undefined && parsed < min) {
    return min;
  }

  // Apply max constraint
  if (max !== undefined && parsed > max) {
    return max;
  }

  return parsed;
}

/**
 * Validate and sanitize float input
 * @param value - The value to validate
 * @param defaultValue - Default value if validation fails
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @returns Validated float
 */
export function validateFloat(
  value: string | null | undefined,
  defaultValue: number,
  min?: number,
  max?: number,
): number {
  if (!value) {
    return defaultValue;
  }

  const parsed = parseFloat(value);

  // Check if parsing resulted in a valid number
  if (isNaN(parsed)) {
    return defaultValue;
  }

  // Apply min constraint
  if (min !== undefined && parsed < min) {
    return min;
  }

  // Apply max constraint
  if (max !== undefined && parsed > max) {
    return max;
  }

  return parsed;
}

/**
 * Validate and sanitize string input
 * @param value - The value to validate
 * @param maxLength - Maximum allowed length
 * @returns Sanitized string or undefined
 */
export function validateString(
  value: string | null | undefined,
  maxLength: number = 255,
): string | undefined {
  if (!value) {
    return undefined;
  }

  // Trim whitespace and limit length
  const trimmed = value.trim().slice(0, maxLength);

  // Return undefined if empty after trimming
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Validate email format
 * @param email - Email to validate
 * @returns true if valid email format
 */
export function validateEmail(email: string): boolean {
  if (!email) {
    return false;
  }

  // More comprehensive email regex
  const emailRegex =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validate password strength
 * @param password - Password to validate
 * @returns Object with isValid and error message
 */
export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password) {
    return { isValid: false, error: 'La contraseña es requerida' };
  }

  if (password.length < 12) {
    return { isValid: false, error: 'La contraseña debe tener al menos 12 caracteres' };
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: 'La contraseña debe incluir al menos una letra mayúscula' };
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: 'La contraseña debe incluir al menos una letra minúscula' };
  }

  if (!/[0-9]/.test(password)) {
    return { isValid: false, error: 'La contraseña debe incluir al menos un número' };
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    return {
      isValid: false,
      error: 'La contraseña debe incluir al menos un carácter especial (!@#$%^&*)',
    };
  }

  // Check for common weak passwords
  const weakPasswords = [
    'password123!',
    'Password123!',
    'Admin123!',
    'Welcome123!',
    'Qwerty123!',
    '12345678Aa!',
    'Passw0rd!',
    'ChangeMe123!',
  ];

  if (weakPasswords.some((weak) => password.toLowerCase() === weak.toLowerCase())) {
    return {
      isValid: false,
      error: 'Esta contraseña es muy común, por favor elige una más segura',
    };
  }

  return { isValid: true };
}

/**
 * Validate username
 * @param username - Username to validate
 * @returns Object with isValid and error message
 */
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  if (!username) {
    return { isValid: false, error: 'El nombre de usuario es requerido' };
  }

  if (username.length < 3) {
    return { isValid: false, error: 'El nombre de usuario debe tener al menos 3 caracteres' };
  }

  if (username.length > 30) {
    return { isValid: false, error: 'El nombre de usuario no puede tener más de 30 caracteres' };
  }

  // Only allow alphanumeric, underscore, and hyphen
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return {
      isValid: false,
      error: 'El nombre de usuario solo puede contener letras, números, guiones y guiones bajos',
    };
  }

  return { isValid: true };
}

/**
 * Sanitize search query to prevent injection attacks
 * @param query - Search query to sanitize
 * @param maxLength - Maximum allowed length
 * @returns Sanitized query
 */
export function sanitizeSearchQuery(
  query: string | null | undefined,
  maxLength: number = 100,
): string | undefined {
  if (!query) {
    return undefined;
  }

  // Remove potentially dangerous characters
  const sanitized = query
    .trim()
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/['"]/g, '') // Remove quotes
    .slice(0, maxLength);

  return sanitized.length > 0 ? sanitized : undefined;
}

/**
 * Validate array of integers (for comma-separated IDs)
 * @param value - Comma-separated string of integers
 * @param max - Maximum number of items allowed
 * @returns Array of validated integers
 */
export function validateIntegerArray(
  value: string | null | undefined,
  max: number = 50,
): number[] | undefined {
  if (!value) {
    return undefined;
  }

  try {
    const items = value
      .split(',')
      .slice(0, max) // Limit number of items
      .map((id) => parseInt(id.trim(), 10))
      .filter((id) => !isNaN(id) && id > 0); // Only valid positive integers

    return items.length > 0 ? items : undefined;
  } catch {
    return undefined;
  }
}
