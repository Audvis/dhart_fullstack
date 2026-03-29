import { fetchWordPress } from '@/src/lib/woocommerce';
import { type WordPressPage } from '@/src/types/wordpress';

export async function getPageBySlugServer(slug: string): Promise<WordPressPage | null> {
  const pages = await fetchWordPress<WordPressPage[]>(
    'pages',
    { slug, _embed: true },
    { next: { revalidate: 120 } },
  );

  return pages?.[0] ?? null;
}

export async function getAllPageSlugs(): Promise<{ slug: string }[]> {
  const pages = await fetchWordPress<WordPressPage[]>(
    'pages',
    { per_page: 100, status: 'publish', _fields: 'slug' },
    { next: { revalidate: 300 } },
  );

  return pages.map((p) => ({ slug: p.slug }));
}
