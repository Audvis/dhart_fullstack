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
        {
          error: 'Post not found',
          message: `No post found with slug: ${slug}`,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(posts[0]);
  } catch (error) {
    console.error(`Error fetching post ${params.slug}:`, error);
    return NextResponse.json(
      {
        error: 'Failed to fetch post',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
