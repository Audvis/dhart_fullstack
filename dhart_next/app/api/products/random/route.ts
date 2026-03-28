import { NextResponse } from 'next/server';
import { buildWooCommerceUrl, getWooCommerceAuthHeaders } from '@/src/lib/woocommerce';
import { WooCommerceProduct } from '@/src/types/woocommerce';

/**
 * GET /api/products/random
 * Devuelve 4 productos aleatorios usando un offset random
 */
export async function GET() {
  try {
    // Petición ligera para obtener el total de productos
    const countUrl = buildWooCommerceUrl('products', {
      per_page: 1,
      status: 'publish',
    });
    const countRes = await fetch(countUrl, {
      headers: getWooCommerceAuthHeaders(),
      next: { revalidate: 300 },
    });

    if (!countRes.ok) {
      throw new Error(`WooCommerce error: ${countRes.status}`);
    }

    const total = parseInt(countRes.headers.get('X-WP-Total') || '0', 10);
    const count = 4;
    const maxOffset = Math.max(0, total - count);
    const offset = Math.floor(Math.random() * (maxOffset + 1));

    const productsUrl = buildWooCommerceUrl('products', {
      per_page: count,
      offset,
      status: 'publish',
    });
    const productsRes = await fetch(productsUrl, {
      headers: getWooCommerceAuthHeaders(),
      cache: 'no-store',
    });

    if (!productsRes.ok) {
      throw new Error(`WooCommerce error: ${productsRes.status}`);
    }

    const products: WooCommerceProduct[] = await productsRes.json();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching random products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch random products' },
      { status: 500 }
    );
  }
}
