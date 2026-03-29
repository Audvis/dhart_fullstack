import type { MetadataRoute } from 'next';
import { getPostsServer } from '@/src/modules/blog/services/posts_server';

const SITE_URL = 'https://dhart1111.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  // Dynamic blog posts
  let postPages: MetadataRoute.Sitemap = [];
  try {
    const posts = await getPostsServer({ per_page: 100 });
    postPages = posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.modified_gmt),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));
  } catch {
    // If WordPress is unreachable, return only static pages
  }

  return [...staticPages, ...postPages];
}
