import { type NextRequest } from 'next/server';

export const ACCESS_COOKIE_NAME = 'dhart_access_token';
export const REFRESH_COOKIE_NAME = 'dhart_refresh_token';

/**
 * Obtiene el access token desde cookie HttpOnly y mantiene compatibilidad
 * temporal con Authorization header mientras migra el cliente.
 */
export function getAccessTokenFromRequest(request: NextRequest): string | null {
  const cookieToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  return authHeader.slice(7);
}
