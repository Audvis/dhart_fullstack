import { NextRequest, NextResponse } from 'next/server';
import { verifyRefreshToken, signAccessToken } from '@/src/lib/jwt';

/**
 * POST /api/auth/refresh
 * Renueva el access token usando el refresh token almacenado en cookie httpOnly
 */
export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('dhart_refresh_token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'No refresh token provided' },
        { status: 401 }
      );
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

    return NextResponse.json({ accessToken, user });
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { error: 'Invalid or expired refresh token' },
      { status: 401 }
    );
  }
}
