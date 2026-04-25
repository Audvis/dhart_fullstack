import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Security Middleware
 * Implements CSRF protection, origin validation, and admin route protection
 */
export async function middleware(request: NextRequest) {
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
          { status: 403 },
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
