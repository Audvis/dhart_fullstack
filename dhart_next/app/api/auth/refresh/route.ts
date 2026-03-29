import { type NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '@/src/lib/auth';
import { verifyRefreshToken, signAccessToken } from '@/src/lib/jwt';

/**
 * POST /api/auth/refresh
 * Renueva el access token usando el refresh token almacenado en cookie httpOnly
 */
export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: 'No refresh token provided' }, { status: 401 });
    }

    // Verificar el refresh token
    const payload = await verifyRefreshToken(refreshToken);

    // Generar nuevo access token con los claims del refresh token
    const accessToken = await signAccessToken({
      userId: parseInt(payload.sub, 10),
      username: payload.username,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      roles: payload.roles,
    });

    const user = {
      id: parseInt(payload.sub, 10),
      username: payload.username,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      roles: payload.roles,
    };

    const response = NextResponse.json({ user });
    response.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: parseInt(process.env.JWT_ACCESS_TTL || '900', 10),
    });

    return response;
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json({ error: 'Invalid or expired refresh token' }, { status: 401 });
  }
}
