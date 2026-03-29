'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { type WordPressPost } from '@/src/types/wordpress';
import { sanitizeGutenbergHTML, stripHTMLTags } from '@/src/lib/security/sanitize';
import { Badge } from '@/src/shared/ui/atoms';
import {
  getFeaturedImageUrl,
  getFeaturedImageAlt,
  getAuthorName,
  getAuthorAvatar,
  getCategories,
  getTags,
  formatPostDate,
  estimateReadingTime,
} from '../utils/post-helpers';

interface BlogPostDetailProps {
  post: WordPressPost;
}

export default function BlogPostDetail({ post }: BlogPostDetailProps) {
  const [imgError, setImgError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const imageUrl = getFeaturedImageUrl(post);
  const imageAlt = getFeaturedImageAlt(post);
  const authorName = getAuthorName(post);
  const authorAvatar = getAuthorAvatar(post);
  const categories = getCategories(post);
  const tags = getTags(post);
  const date = formatPostDate(post.date);
  const readTime = estimateReadingTime(post.content.rendered);

  return (
    <>
      {/* Categories */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((cat) => (
            <Badge key={cat.id} variant="primary">
              {cat.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-6">
        {stripHTMLTags(post.title.rendered)}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-4 mb-8 text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-2">
          {authorAvatar && !avatarError ? (
            <Image
              src={authorAvatar}
              alt={authorName}
              width={32}
              height={32}
              unoptimized
              className="rounded-full"
              onError={() => setAvatarError(true)}
            />
          ) : (
            <span className="material-symbols-outlined text-xl">person</span>
          )}
          <span className="font-medium">{authorName}</span>
        </div>
        <span className="hidden sm:inline">·</span>
        <span>{date}</span>
        <span className="hidden sm:inline">·</span>
        <span>{readTime} min de lectura</span>
      </div>

      {/* Featured Image */}
      {imageUrl && !imgError && (
        <div className="relative aspect-video w-full rounded-xl overflow-hidden mb-10 bg-gray-100 dark:bg-gray-800">
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 896px) 100vw, 896px"
            priority
            onError={() => setImgError(true)}
          />
        </div>
      )}

      {/* Gutenberg Content */}
      <div
        className="wp-block-content prose prose-lg dark:prose-invert max-w-none
          prose-headings:font-black prose-headings:tracking-tight
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-img:rounded-lg
          prose-pre:bg-[#1e1e1e] prose-pre:text-gray-200"
        dangerouslySetInnerHTML={{
          __html: sanitizeGutenbergHTML(post.content.rendered),
        }}
      />

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
          <div className="flex flex-wrap items-center gap-2">
            <span className="material-symbols-outlined text-gray-400 text-xl">sell</span>
            {tags.map((tag) => (
              <Badge key={tag.id} className="font-medium text-gray-600 dark:text-gray-400">
                {tag.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Back to blog */}
      <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
          Volver al blog
        </Link>
      </div>
    </>
  );
}
