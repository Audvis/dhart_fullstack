import { NextRequest, NextResponse } from 'next/server';
import { fetchWordPress } from '@/src/lib/woocommerce';
import { WordPressPost } from '@/src/types/wordpress';

/**
 * GET /api/posts/[slug]
 * Fetch a single post by slug from WordPress
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;

    // Validate slug format
    if (!/^[a-zA-Z0-9-]+$/.test(slug)) {
      return NextResponse.json(
        { error: 'Invalid slug format' },
        { status: 400 }
      );
    }

    // Fetch post from WordPress by slug
    const posts = await fetchWordPress<WordPressPost[]>(
      'posts',
      {
        slug: slug,
        _embed: true,
      },
      {
        next: { revalidate: 120 }, // Cache for 2 minutes
      }
    );

    if (!posts || posts.length === 0) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(posts[0]);
  } catch (error) {
    console.error(`Error fetching post ${params.slug}:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch post' },
      { status: 500 }
    );
  }
}
