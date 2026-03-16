import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { WordPressPost } from '@/src/types/wordpress';
import { stripHTML } from '@/src/lib/security/sanitize';
import { Badge } from '@/src/shared/ui/atoms';
import {
  getFeaturedImageUrl,
  getFeaturedImageAlt,
  getCategories,
  formatPostDate,
  estimateReadingTime,
} from '../utils/post-helpers';

interface BlogPostCardProps {
  post: WordPressPost;
}

export default function BlogPostCard({ post }: BlogPostCardProps) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = getFeaturedImageUrl(post);
  const imageAlt = getFeaturedImageAlt(post);
  const categories = getCategories(post);
  const date = formatPostDate(post.date);
  const readTime = estimateReadingTime(post.content.rendered);
  const excerpt = stripHTML(post.excerpt.rendered).slice(0, 160);

  return (
    <article className="group bg-white dark:bg-background-dark rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-card dark:shadow-card-dark hover:shadow-card-hover dark:hover:shadow-card-dark-hover hover:-translate-y-1 hover:border-primary/30 transition-all duration-300">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="aspect-video overflow-hidden relative bg-gray-100 dark:bg-gray-800">
          {imageUrl && !imgError ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              unoptimized
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="material-symbols-outlined text-gray-400 text-5xl">article</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </Link>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-3">
          {categories[0] && (
            <Badge className="text-primary">{categories[0].name}</Badge>
          )}
          <span className="text-xs text-gray-600 dark:text-gray-400">{date}</span>
        </div>
        <Link href={`/blog/${post.slug}`}>
          <h3
            className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed">
          {excerpt}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400">{readTime} min de lectura</span>
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1 text-primary font-bold text-sm group-hover:gap-2 transition-all"
          >
            Leer más
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
