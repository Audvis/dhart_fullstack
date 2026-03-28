import { NextRequest, NextResponse } from 'next/server';
import { buildWooCommerceUrl, getWooCommerceAuthHeaders } from '@/src/lib/woocommerce';

/**
 * POST /api/auth/register
 * Create a new customer in WooCommerce (server-side proxy with auth)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { username, email, password, first_name, last_name } = body;

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: 'Username, email, and password are required' },
        { status: 400 }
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
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Failed to create account' },
        { status: response.status }
      );
    }

    const customer = await response.json();
    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: 'Failed to create account' },
      { status: 500 }
    );
  }
}
