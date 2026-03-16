"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { WordPressPost } from "@/src/types/wordpress";
import { stripHTML } from "@/src/lib/security/sanitize";
import { Badge, Button } from "@/src/shared/ui/atoms";
import { EmptyState } from "@/src/shared/ui/molecules";
import BlogPostCard from "./BlogPostCard";
import {
  getFeaturedImageUrl,
  getFeaturedImageAlt,
  getCategories,
  formatPostDate,
  estimateReadingTime,
} from "../utils/post-helpers";

interface BlogPageContentProps {
  posts: WordPressPost[];
}

export default function BlogPageContent({ posts }: BlogPageContentProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  const [featuredImgError, setFeaturedImgError] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    posts.forEach((post) => {
      getCategories(post).forEach((cat) => cats.add(cat.name));
    });
    return ["Todos", ...Array.from(cats)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeCategory === "Todos") return posts;
    return posts.filter((post) =>
      getCategories(post).some((cat) => cat.name === activeCategory)
    );
  }, [posts, activeCategory]);

  const featuredPost = filteredPosts[0];
  const gridPosts = filteredPosts.slice(1);

  if (posts.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <EmptyState
          icon="article"
          title="No hay articulos"
          description="Aun no hay articulos publicados."
        />
      </div>
    );
  }

  return (
    <>
      {/* Categories Filter */}
      <div className="mb-12">
        <div className="flex flex-wrap gap-3 justify-center">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-2 rounded-full font-semibold transition-all ${
                activeCategory === category
                  ? "bg-primary text-black hover:scale-105"
                  : "bg-gray-200/50 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Empty filtered state */}
      {filteredPosts.length === 0 && (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="text-center">
            <EmptyState
              icon="article"
              title="No hay articulos"
              description={`No hay articulos en la categoria "${activeCategory}".`}
            />
            <Button onClick={() => setActiveCategory("Todos")} size="sm">
              Ver todos
            </Button>
          </div>
        </div>
      )}

      {/* Featured Post */}
      {featuredPost && (
        <div className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white dark:bg-background-dark rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-lg">
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="aspect-video lg:aspect-auto lg:min-h-[400px] overflow-hidden relative bg-gray-100 dark:bg-gray-800"
            >
              {getFeaturedImageUrl(featuredPost) && !featuredImgError ? (
                <Image
                  src={getFeaturedImageUrl(featuredPost)!}
                  alt={getFeaturedImageAlt(featuredPost)}
                  fill
                  unoptimized
                  className="object-cover hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                  onError={() => setFeaturedImgError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-gray-400 text-7xl">
                    article
                  </span>
                </div>
              )}
            </Link>
            <div className="p-8 flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-4">
                <Badge variant="primary">Destacado</Badge>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {formatPostDate(featuredPost.date)}
                </span>
              </div>
              <Link href={`/blog/${featuredPost.slug}`}>
                <h2
                  className="text-3xl font-black mb-4 hover:text-primary transition-colors"
                  dangerouslySetInnerHTML={{
                    __html: featuredPost.title.rendered,
                  }}
                />
              </Link>
              <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed line-clamp-3">
                {stripHTML(featuredPost.excerpt.rendered)}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {estimateReadingTime(featuredPost.content.rendered)} min de
                  lectura
                </span>
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all"
                >
                  Leer mas
                  <span className="material-symbols-outlined text-xl">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Grid */}
      {gridPosts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {gridPosts.map((post) => (
            <BlogPostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}
