import { useQuery } from '@tanstack/react-query';
import {
  getPostsServices,
  type GetPostsParams,
  getPostBySlugService,
} from '../services/posts_services';

export function useBlogPosts(params: GetPostsParams = {}) {
  return useQuery({
    queryKey: ['posts', params],
    queryFn: () => getPostsServices(params),
  });
}

export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: ['post', slug],
    queryFn: () => getPostBySlugService(slug),
    enabled: !!slug,
  });
}
