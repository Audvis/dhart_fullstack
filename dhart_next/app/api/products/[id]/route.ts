import { NextRequest, NextResponse } from 'next/server';
import { fetchWooCommerce } from '@/src/lib/woocommerce';
import { WooCommerceProduct } from '@/src/types/woocommerce';

/**
 * GET /api/products/[id]
 * Fetch a single product by ID from WooCommerce
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id;

    // Validate ID is a positive integer
    if (!/^\d+$/.test(productId) || parseInt(productId, 10) <= 0) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    // Fetch product from WooCommerce
    const product = await fetchWooCommerce<WooCommerceProduct>(
      `products/${productId}`,
      {},
      {
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    return NextResponse.json(product);
  } catch (error) {
    console.error(`Error fetching product ${params.id}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
