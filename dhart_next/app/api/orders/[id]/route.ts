import { NextRequest, NextResponse } from 'next/server';
import { fetchWooCommerce } from '@/src/lib/woocommerce';
import { WooCommerceOrder } from '@/src/types/woocommerce';
import { validateInteger } from '@/src/lib/security/validation';

/**
 * GET /api/orders/[id]
 * Fetch a single order by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = validateInteger(params.id, 0, 1);
    if (!orderId) {
      return NextResponse.json(
        { error: 'Invalid order ID' },
        { status: 400 }
      );
    }

    const order = await fetchWooCommerce<WooCommerceOrder>(`orders/${orderId}`);
    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch order',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
