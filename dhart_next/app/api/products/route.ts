import { NextRequest, NextResponse } from 'next/server';
import { fetchWooCommerce } from '@/src/lib/woocommerce';
import {
  WooCommerceProduct,
  ProductsQueryParams,
} from '@/src/types/woocommerce';
import { validateInteger, validateFloat, sanitizeSearchQuery } from '@/src/lib/security/validation';

/**
 * GET /api/products
 * Fetch products from WooCommerce with optional filtering
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Build query parameters with validation
    const params: ProductsQueryParams = {
      page: validateInteger(searchParams.get('page'), 1, 1, 1000),
      per_page: validateInteger(searchParams.get('per_page'), 100, 1, 100),
      status: 'publish',
    };

    // Add optional filters with validation
    const searchQuery = sanitizeSearchQuery(searchParams.get('search'));
    if (searchQuery) {
      params.search = searchQuery;
    }

    const category = validateInteger(searchParams.get('category'), 0, 1);
    if (category > 0) {
      params.category = category;
    }

    const minPrice = validateFloat(searchParams.get('min_price'), 0, 0);
    if (minPrice > 0) {
      params.min_price = minPrice;
    }

    const maxPrice = validateFloat(searchParams.get('max_price'), 0, 0);
    if (maxPrice > 0) {
      params.max_price = maxPrice;
    }

    if (searchParams.get('orderby')) {
      params.orderby = searchParams.get('orderby') as
        | 'date'
        | 'id'
        | 'title'
        | 'price';
    }

    if (searchParams.get('order')) {
      params.order = searchParams.get('order') as 'asc' | 'desc';
    }

    if (searchParams.get('on_sale') === 'true') {
      params.on_sale = true;
    }

    if (searchParams.get('featured') === 'true') {
      params.featured = true;
    }

    // Fetch products from WooCommerce
    const products = await fetchWooCommerce<WooCommerceProduct[]>(
      'products',
      params as Record<string, string | number | boolean>,
      {
        next: { revalidate: 60 }, // Cache for 60 seconds
      }
    );

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch products',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
