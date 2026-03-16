import { NextRequest, NextResponse } from 'next/server';
import { fetchWordPress } from '@/src/lib/woocommerce';
import { WordPressPost, PostsQueryParams } from '@/src/types/wordpress';
import { validateInteger, validateIntegerArray, sanitizeSearchQuery } from '@/src/lib/security/validation';

/**
 * GET /api/posts
 * Fetch blog posts from WordPress
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Build query parameters with validation
    const params: PostsQueryParams = {
      page: validateInteger(searchParams.get('page'), 1, 1, 1000),
      per_page: validateInteger(searchParams.get('per_page'), 10, 1, 100),
      status: 'publish',
      _embed: true, // Include embedded data (featured media, author, etc.)
    };

    // Add optional filters with validation
    const searchQuery = sanitizeSearchQuery(searchParams.get('search'));
    if (searchQuery) {
      params.search = searchQuery;
    }

    const categories = validateIntegerArray(searchParams.get('categories'));
    if (categories) {
      params.categories = categories;
    }

    const tags = validateIntegerArray(searchParams.get('tags'));
    if (tags) {
      params.tags = tags;
    }

    if (searchParams.get('orderby')) {
      params.orderby = searchParams.get('orderby') as
        | 'date'
        | 'id'
        | 'title'
        | 'author'
        | 'modified';
    }

    if (searchParams.get('order')) {
      params.order = searchParams.get('order') as 'asc' | 'desc';
    }

    // Fetch posts from WordPress
    const posts = await fetchWordPress<WordPressPost[]>(
      'posts',
      params as Record<string, string | number | boolean | number[]>,
      {
        next: { revalidate: 120 }, // Cache for 2 minutes
      }
    );

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch posts',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
