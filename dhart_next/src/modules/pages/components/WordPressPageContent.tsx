"use client";

import { useState } from "react";
import Image from "next/image";
import { WordPressPage } from "@/src/types/wordpress";
import { sanitizeGutenbergHTML } from "@/src/lib/security/sanitize";

interface WordPressPageContentProps {
  page: WordPressPage;
}

export default function WordPressPageContent({ page }: WordPressPageContentProps) {
  const [imgError, setImgError] = useState(false);

  const imageUrl = page._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
  const imageAlt =
    page._embedded?.["wp:featuredmedia"]?.[0]?.alt_text ||
    page.title.rendered.replace(/<[^>]*>/g, "");

  return (
    <>
      {/* Title */}
      <h1
        className="text-4xl sm:text-5xl font-black tracking-tight mb-8"
        dangerouslySetInnerHTML={{ __html: page.title.rendered }}
      />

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
          __html: sanitizeGutenbergHTML(page.content.rendered),
        }}
      />
    </>
  );
}
