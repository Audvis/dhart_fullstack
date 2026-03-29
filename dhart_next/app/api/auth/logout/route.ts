import { NextResponse } from 'next/server';

/**
 * POST /api/auth/logout
 * Elimina el refresh token cookie para cerrar sesion
 */
export async function POST() {
  const response = NextResponse.json({ message: 'Logged out successfully' });
  response.cookies.set('dhart_refresh_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: 0,
  });
  return response;
}
