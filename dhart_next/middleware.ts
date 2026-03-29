import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAccessToken } from '@/src/lib/jwt';

const WORDPRESS_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL || '';

/**
 * Verifica credenciales de admin. Soporta dual-mode:
 * - JWT (tokens que empiezan con "eyJ") -> verifica localmente via jose
 * - Base64 legacy (username:password) -> valida contra WordPress
 * Retorna NextResponse con error si no es admin, o null si es valido.
 */
async function verifyAdminFromMiddleware(request: NextRequest): Promise<NextResponse | null> {
  const authHeader = request.headers.get('authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }

  const token = authHeader.replace('Bearer ', '');

  // Dual-mode: detectar JWT vs Base64 legacy
  if (token.startsWith('eyJ')) {
    // JWT path: verificar localmente
    try {
      const payload = await verifyAccessToken(token);
      const roles: string[] = payload.roles || [];

      if (!roles.includes('administrator')) {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
      }

      return null;
    } catch {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }
  }

  // Legacy Base64 path: validar contra WordPress
  let username: string;
  let password: string;

  try {
    const decoded = atob(token);
    const separatorIndex = decoded.indexOf(':');
    if (separatorIndex === -1) {
      return NextResponse.json({ error: 'Invalid token format' }, { status: 401 });
    }
    username = decoded.substring(0, separatorIndex);
    password = decoded.substring(separatorIndex + 1);
  } catch {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const wpResponse = await fetch(`${WORDPRESS_URL}/wp-json/custom/v1/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!wpResponse.ok) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = await wpResponse.json();
    const roles: string[] = user.roles || [];

    if (!roles.includes('administrator')) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    return null;
  } catch {
    return NextResponse.json(
      { error: 'Authentication service unavailable' },
      { status: 503 }
    );
  }
}

/**
 * Security Middleware
 * Implements CSRF protection, origin validation, and admin route protection
 */
export async function middleware(request: NextRequest) {
  // Proteccion de rutas admin API: verificar rol de administrador
  if (request.nextUrl.pathname.startsWith('/api/admin')) {
    const adminError = await verifyAdminFromMiddleware(request);
    if (adminError) return adminError;
  }

  // CSRF Protection: Verify origin for state-changing requests
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');

    // Allow requests without origin header (same-origin requests in some browsers)
    // But if origin is present, it must match the host
    if (origin) {
      const originUrl = new URL(origin);
      const expectedHost = host || request.nextUrl.host;

      // Check if origin matches our domain
      if (originUrl.host !== expectedHost) {
        console.warn(`CSRF: Blocked request from origin ${origin} to ${expectedHost}`);
        return NextResponse.json(
          { error: 'Invalid origin - potential CSRF attack detected' },
          { status: 403 }
        );
      }
    }
  }

  // Add security headers to response
  const response = NextResponse.next();

  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');

  return response;
}

/**
 * Configure which routes the middleware should run on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
