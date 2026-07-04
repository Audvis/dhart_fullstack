import { type NextRequest, NextResponse } from 'next/server';
import { buildWooCommerceUrl, getWooCommerceAuthHeaders } from '@/src/lib/woocommerce';
import { getAccessTokenFromRequest } from '@/src/lib/auth';
import { verifyAccessToken } from '@/src/lib/jwt';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * PUT /api/auth/profile
 * Actualiza el perfil del usuario autenticado via WooCommerce API.
 * El customer ID se deriva del JWT verificado (nunca del body) para
 * impedir que un usuario modifique el perfil de otro.
 */
export async function PUT(request: NextRequest) {
  try {
    const token = getAccessTokenFromRequest(request);
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    let customerId: number;
    try {
      const payload = await verifyAccessToken(token);
      customerId = parseInt(payload.sub, 10);
      if (isNaN(customerId) || customerId <= 0) {
        return NextResponse.json({ error: 'Invalid token payload' }, { status: 401 });
      }
    } catch {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    const { data } = await request.json();
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Profile data is required' }, { status: 400 });
    }

    // Solo campos permitidos, con validacion de tipos y longitud
    const updates: Record<string, string> = {};
    for (const [field, wooField] of [
      ['firstName', 'first_name'],
      ['lastName', 'last_name'],
      ['email', 'email'],
    ] as const) {
      const value = data[field];
      if (value === undefined) {
        continue;
      }
      if (typeof value !== 'string' || value.length > 255) {
        return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
      }
      updates[wooField] = value;
    }

    if (updates.email && !EMAIL_REGEX.test(updates.email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    const url = buildWooCommerceUrl(`customers/${customerId}`);

    const response = await fetch(url, {
      method: 'PUT',
      headers: getWooCommerceAuthHeaders(),
      body: JSON.stringify(updates),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to update profile' }, { status: response.status });
    }

    const customer = await response.json();
    return NextResponse.json(customer);
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
