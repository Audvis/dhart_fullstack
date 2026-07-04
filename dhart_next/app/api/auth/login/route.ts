import { type NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME } from '@/src/lib/auth';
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

    if (
      !username ||
      !password ||
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      username.length > 255 ||
      password.length > 255
    ) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    // Validar credenciales contra WordPress
    const wpResponse = await fetch(`${WORDPRESS_URL}/wp-json/custom/v1/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!wpResponse.ok) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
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

    // Almacenar ambos tokens en cookies HttpOnly para que no queden expuestos a JavaScript
    const response = NextResponse.json({ user });
    response.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: parseInt(process.env.JWT_ACCESS_TTL || '900', 10),
    });
    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth',
      maxAge: parseInt(process.env.JWT_REFRESH_TTL || '604800', 10),
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
