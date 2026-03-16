import { NextRequest, NextResponse } from 'next/server';
import { buildWooCommerceUrl } from '@/src/lib/woocommerce';

/**
 * PUT /api/auth/profile
 * Update user profile via WooCommerce API
 */
export async function PUT(request: NextRequest) {
  try {
    const { customerId, data } = await request.json();

    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      );
    }

    const url = buildWooCommerceUrl(`customers/${customerId}`);

    const response = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Update failed' }));
      return NextResponse.json(
        { error: errorData.message || 'Failed to update profile' },
        { status: response.status }
      );
    }

    const customer = await response.json();
    return NextResponse.json(customer);
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
