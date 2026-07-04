import { type NextRequest, NextResponse } from 'next/server';
import { buildWooCommerceUrl, getWooCommerceAuthHeaders } from '@/src/lib/woocommerce';
import { rateLimit } from '@/src/lib/rate-limit';

/**
 * POST /api/auth/register
 * Create a new customer in WooCommerce (server-side proxy with auth)
 */
export async function POST(request: NextRequest) {
  // Rate limit: 3 intentos por IP cada hora
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const { success } = rateLimit(`register:${ip}`, 3, 60 * 60 * 1000);
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  }

  try {
    const body = await request.json();

    const { username, email, password, first_name, last_name } = body;

    const isValidField = (v: unknown) => typeof v === 'string' && v.length > 0 && v.length <= 255;
    if (!isValidField(username) || !isValidField(email) || !isValidField(password)) {
      return NextResponse.json(
        { error: 'Username, email, and password are required' },
        { status: 400 },
      );
    }

    const url = buildWooCommerceUrl('customers');

    const response = await fetch(url, {
      method: 'POST',
      headers: getWooCommerceAuthHeaders(),
      body: JSON.stringify({
        username,
        email,
        password,
        first_name: first_name || '',
        last_name: last_name || '',
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to create account' }, { status: response.status });
    }

    const customer = await response.json();
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
  }
}
