import { NextRequest, NextResponse } from 'next/server';
import { fetchWooCommerce } from '@/src/lib/woocommerce';
import {
  WooCommerceCategoryFull,
  CategoriesQueryParams,
} from '@/src/types/woocommerce';
import { validateInteger, sanitizeSearchQuery } from '@/src/lib/security/validation';

/**
 * GET /api/categories
 * Fetch product categories from WooCommerce
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Build query parameters with validation
    const params: CategoriesQueryParams = {
      page: validateInteger(searchParams.get('page'), 1, 1, 1000),
      per_page: validateInteger(searchParams.get('per_page'), 100, 1, 100),
    };

    // Add optional filters with validation
    const searchQuery = sanitizeSearchQuery(searchParams.get('search'));
    if (searchQuery) {
      params.search = searchQuery;
    }

    const parent = validateInteger(searchParams.get('parent'), 0, 0);
    if (parent >= 0) {
      params.parent = parent;
    }

    if (searchParams.get('orderby')) {
      params.orderby = searchParams.get('orderby') as
        | 'id'
        | 'name'
        | 'slug'
        | 'count';
    }

    if (searchParams.get('order')) {
      params.order = searchParams.get('order') as 'asc' | 'desc';
    }

    // Fetch categories from WooCommerce
    const categories = await fetchWooCommerce<WooCommerceCategoryFull[]>(
      'products/categories',
      params as Record<string, string | number>,
      {
        next: { revalidate: 300 }, // Cache for 5 minutes
      }
    );

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch categories',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
