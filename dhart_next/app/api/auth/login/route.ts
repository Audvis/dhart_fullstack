import { NextRequest, NextResponse } from 'next/server';
import { signAccessToken, signRefreshToken } from '@/src/lib/jwt';
import { rateLimit } from '@/src/lib/rate-limit';

const WORDPRESS_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL || '';

/**
 * POST /api/auth/login
 * Valida credenciales contra WordPress y retorna JWT access + refresh tokens
 */
export async function POST(request: NextRequest) {
  // Rate limit: 5 intentos por IP cada 15 minutos
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const { success } = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }

  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Validar credenciales contra WordPress
    const wpResponse = await fetch(`${WORDPRESS_URL}/wp-json/custom/v1/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!wpResponse.ok) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const wpUser = await wpResponse.json();

    // Mapear campos de WordPress (snake_case) al formato de la app (camelCase)
    const user = {
      id: wpUser.id,
      username: wpUser.username,
      email: wpUser.email,
      firstName: wpUser.first_name || '',
      lastName: wpUser.last_name || '',
      displayName: wpUser.display_name || wpUser.name || '',
      avatar: wpUser.avatar_url || '',
      roles: wpUser.roles || [],
    };

    // Generar JWT tokens
    const tokenPayload = {
      userId: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roles: user.roles,
    };

    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(tokenPayload),
      signRefreshToken(tokenPayload),
    ]);

    // Retornar access token en body y refresh token como httpOnly cookie
    const response = NextResponse.json({ accessToken, user });
    response.cookies.set('dhart_refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: parseInt(process.env.JWT_REFRESH_TTL || '604800', 10),
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
