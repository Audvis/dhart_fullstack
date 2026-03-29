import { type WordPressPost } from '@/src/types/wordpress';
import { stripHTML } from '@/src/lib/security/sanitize';

export function getFeaturedImageUrl(post: WordPressPost): string | undefined {
  return post._embedded?.['wp:featuredmedia']?.[0]?.source_url;
}

export function getFeaturedImageAlt(post: WordPressPost): string {
  return post._embedded?.['wp:featuredmedia']?.[0]?.alt_text || post.title.rendered;
}

export function getAuthorName(post: WordPressPost): string {
  return post._embedded?.author?.[0]?.name || 'Dhart';
}

export function getAuthorAvatar(post: WordPressPost): string | undefined {
  const avatarUrls = post._embedded?.author?.[0]?.avatar_urls;
  if (!avatarUrls) {
    return undefined;
  }
  return avatarUrls['96'] || avatarUrls['48'] || avatarUrls['24'];
}

export function getCategories(post: WordPressPost) {
  const terms = post._embedded?.['wp:term'];
  if (!terms || !terms[0]) {
    return [];
  }
  return terms[0];
}

export function getTags(post: WordPressPost) {
  const terms = post._embedded?.['wp:term'];
  if (!terms || !terms[1]) {
    return [];
  }
  return terms[1];
}

export function formatPostDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function estimateReadingTime(htmlContent: string): number {
  const text = stripHTML(htmlContent);
  const wordCount = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(wordCount / 200));
}
