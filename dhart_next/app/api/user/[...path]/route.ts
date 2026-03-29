import { type NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken } from '@/src/lib/jwt';

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5000';
const FLASK_API_KEY = process.env.FLASK_API_KEY || '';
const WORDPRESS_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL || '';

function validatePath(segments: string[]): boolean {
  return segments.every((s) => /^[a-zA-Z0-9_-]+$/.test(s));
}

const MAX_BODY_SIZE = 1 * 1024 * 1024; // 1MB

/**
 * Extrae wp_user_id del Bearer token. Soporta dual-mode:
 * - JWT (tokens que empiezan con "eyJ") -> verifica localmente, extrae sub como userId
 * - Base64 legacy (username:password) -> valida contra WordPress
 */
async function getUserIdFromToken(
  request: NextRequest,
): Promise<{ userId: number } | { error: string; status: number }> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: 'Authentication required', status: 401 };
  }

  const token = authHeader.replace('Bearer ', '');

  // Dual-mode: detectar JWT vs Base64 legacy
  if (token.startsWith('eyJ')) {
    try {
      const payload = await verifyAccessToken(token);
      const userId = parseInt(payload.sub, 10);
      if (isNaN(userId)) {
        return { error: 'Invalid token payload', status: 401 };
      }
      return { userId };
    } catch {
      return { error: 'Invalid or expired token', status: 401 };
    }
  }

  // Legacy Base64 path: validar contra WordPress
  let username: string;
  let password: string;

  try {
    const decoded = atob(token);
    const separatorIndex = decoded.indexOf(':');
    if (separatorIndex === -1) {
      return { error: 'Invalid token format', status: 401 };
    }
    username = decoded.substring(0, separatorIndex);
    password = decoded.substring(separatorIndex + 1);
  } catch {
    return { error: 'Invalid token', status: 401 };
  }

  try {
    const wpResponse = await fetch(`${WORDPRESS_URL}/wp-json/custom/v1/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!wpResponse.ok) {
      return { error: 'Invalid credentials', status: 401 };
    }

    const user = await wpResponse.json();
    return { userId: user.id || user.ID };
  } catch {
    return { error: 'Authentication service unavailable', status: 503 };
  }
}

/**
 * Proxy generico a Flask con X-API-Key y X-WP-User-Id.
 */
async function proxyToFlask(request: NextRequest, params: { path: string[] }, method: string) {
  if (!validatePath(params.path)) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
  }

  // Body size check for POST/PUT/PATCH
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 });
    }
  }

  const auth = await getUserIdFromToken(request);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const path = params.path.join('/');
  const searchParams = request.nextUrl.searchParams.toString();
  const url = `${FLASK_API_URL}/api/${path}${searchParams ? `?${searchParams}` : ''}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-API-Key': FLASK_API_KEY,
    'X-WP-User-Id': String(auth.userId),
  };

  const fetchOptions: RequestInit = {
    method,
    headers,
    cache: 'no-store',
  };

  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    try {
      const body = await request.text();
      if (body) {
        fetchOptions.body = body;
      }
    } catch {
      // No body
    }
  }

  try {
    let response = await fetch(url, { ...fetchOptions, redirect: 'manual' });

    // Si Flask redirige (trailing slash), seguir manualmente con headers
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (location) {
        response = await fetch(location, fetchOptions);
      }
    }

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }
    return NextResponse.json(data);
  } catch (_error) {
    return NextResponse.json({ error: 'Failed to fetch data from backend' }, { status: 500 });
  }
}

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyToFlask(request, params, 'GET');
}

export async function POST(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyToFlask(request, params, 'POST');
}

export async function PUT(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyToFlask(request, params, 'PUT');
}

export async function DELETE(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyToFlask(request, params, 'DELETE');
}
