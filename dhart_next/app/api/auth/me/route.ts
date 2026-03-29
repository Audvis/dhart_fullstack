import { type NextRequest, NextResponse } from 'next/server';
import { getAccessTokenFromRequest } from '@/src/lib/auth';
import { verifyAccessToken } from '@/src/lib/jwt';

/**
 * GET /api/auth/me
 * Retorna los datos del usuario actual a partir del access token JWT
 */
export async function GET(request: NextRequest) {
  try {
    const token = getAccessTokenFromRequest(request);
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const payload = await verifyAccessToken(token);

    return NextResponse.json({
      id: parseInt(payload.sub, 10),
      username: payload.username,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      roles: payload.roles,
    });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }
}
