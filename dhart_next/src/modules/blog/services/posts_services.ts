import { WordPressPost } from '@/src/types/wordpress';

export interface GetPostsParams {
  search?: string;
  categories?: number[];
  tags?: number[];
  orderby?: 'date' | 'id' | 'title' | 'author' | 'modified';
  order?: 'asc' | 'desc';
  page?: number;
  per_page?: number;
}

export const getPostsServices = async (
  params: GetPostsParams = {}
): Promise<WordPressPost[]> => {
  // Build query string from parameters
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (key === 'categories' || key === 'tags') {
        // Handle array parameters
        queryParams.append(key, (value as number[]).join(','));
      } else {
        queryParams.append(key, String(value));
      }
    }
  });

  const queryString = queryParams.toString();
  const url = `/api/posts${queryString ? `?${queryString}` : ''}`;

  const response = await fetch(url, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener posts: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data;
};

export const getPostBySlugService = async (
  slug: string
): Promise<WordPressPost> => {
  const response = await fetch(`/api/posts/${slug}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Error al obtener post: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data;
};
