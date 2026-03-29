'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { type WordPressPost } from '@/src/types/wordpress';
import { getPostsServices } from '@/src/modules/blog/services/posts_services';
import BlogPostCard from '@/src/modules/blog/components/BlogPostCard';

export default function HomeBlogSection() {
  const [posts, setPosts] = useState<WordPressPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPostsServices({ per_page: 3, orderby: 'date', order: 'desc' })
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section>
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold leading-tight tracking-[-0.015em]">
            Reflexiones & Consciencia Digital
          </h2>
          <div className="section-accent-bar" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 dark:bg-gray-800 rounded-xl" />
              <div className="mt-4 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
                <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-full" />
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-full" />
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (posts.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-gray-900 dark:text-white text-3xl sm:text-4xl font-bold leading-tight tracking-[-0.015em]">
          Desde Nuestro Blog
        </h2>
        <div className="section-accent-bar" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {posts.map((post) => (
          <BlogPostCard key={post.id} post={post} />
        ))}
      </div>
      <div className="text-center mt-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-primary font-bold hover:underline text-lg"
        >
          Leer más reflexiones
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      </div>
    </section>
  );
}
