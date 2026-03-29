import { fetchWordPress } from '@/src/lib/woocommerce';
import { type WordPressPost } from '@/src/types/wordpress';

/**
 * Server-side post fetching functions.
 * These call WordPress directly and are meant for Server Components / generateMetadata.
 */

export async function getPostsServer(
  params: {
    per_page?: number;
    page?: number;
    orderby?: string;
    order?: string;
    categories?: number[];
    tags?: number[];
    search?: string;
  } = {},
): Promise<WordPressPost[]> {
  const queryParams: Record<string, string | number | boolean | number[]> = {
    per_page: params.per_page ?? 10,
    page: params.page ?? 1,
    status: 'publish',
    _embed: true,
  };

  if (params.orderby) {
    queryParams.orderby = params.orderby;
  }
  if (params.order) {
    queryParams.order = params.order;
  }
  if (params.categories?.length) {
    queryParams.categories = params.categories;
  }
  if (params.tags?.length) {
    queryParams.tags = params.tags;
  }
  if (params.search) {
    queryParams.search = params.search;
  }

  return fetchWordPress<WordPressPost[]>('posts', queryParams, {
    next: { revalidate: 120 },
  });
}

export async function getPostBySlugServer(slug: string): Promise<WordPressPost | null> {
  const posts = await fetchWordPress<WordPressPost[]>(
    'posts',
    { slug, _embed: true },
    { next: { revalidate: 120 } },
  );

  return posts?.[0] ?? null;
}

export async function getAllPostSlugs(): Promise<{ slug: string }[]> {
  const posts = await fetchWordPress<WordPressPost[]>(
    'posts',
    { per_page: 100, status: 'publish', _fields: 'slug' },
    { next: { revalidate: 300 } },
  );

  return posts.map((p) => ({ slug: p.slug }));
}
