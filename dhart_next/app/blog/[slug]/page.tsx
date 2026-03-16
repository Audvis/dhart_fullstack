import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/src/shared/ui/molecules";
import {
  getPostBySlugServer,
  getAllPostSlugs,
} from "@/src/modules/blog/services/posts_server";
import {
  getFeaturedImageUrl,
  getAuthorName,
  getCategories,
  getTags,
} from "@/src/modules/blog/utils/post-helpers";
import { stripHTML } from "@/src/lib/security/sanitize";
import BlogPostDetail from "@/src/modules/blog/components/BlogPostDetail";

const SITE_URL = "https://dhart1111.com";

interface BlogPostPageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  try {
    return await getAllPostSlugs();
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const post = await getPostBySlugServer(params.slug);

  if (!post) {
    return {
      title: "Articulo no encontrado - Dhart 11:11",
    };
  }

  const title = stripHTML(post.title.rendered);
  const description = stripHTML(post.excerpt.rendered).slice(0, 160);
  const imageUrl = getFeaturedImageUrl(post);
  const categories = getCategories(post);

  return {
    title: `${title} - Dhart 11:11`,
    description,
    keywords: [
      ...categories.map((c) => c.name),
      ...getTags(post).map((t) => t.name),
      "Dhart 11:11",
    ],
    authors: [{ name: getAuthorName(post) }],
    alternates: {
      canonical: `${SITE_URL}/blog/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/blog/${post.slug}`,
      siteName: "Dhart 11:11",
      type: "article",
      locale: "es_ES",
      publishedTime: post.date_gmt,
      modifiedTime: post.modified_gmt,
      authors: [getAuthorName(post)],
      section: categories[0]?.name,
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            width: post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.width,
            height: post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.height,
            alt: stripHTML(post.title.rendered),
          },
        ],
      }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl && { images: [imageUrl] }),
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getPostBySlugServer(params.slug);

  if (!post) {
    notFound();
  }

  const title = stripHTML(post.title.rendered);
  const description = stripHTML(post.excerpt.rendered).slice(0, 160);
  const imageUrl = getFeaturedImageUrl(post);
  const authorName = getAuthorName(post);
  const categories = getCategories(post);

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    image: imageUrl || undefined,
    datePublished: post.date_gmt,
    dateModified: post.modified_gmt,
    author: {
      "@type": "Person",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "Dhart 11:11",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
    ...(categories.length > 0 && {
      articleSection: categories.map((c) => c.name).join(", "),
    }),
    keywords: [
      ...categories.map((c) => c.name),
      ...getTags(post).map((t) => t.name),
    ].join(", "),
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: 'Home', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: title },
        ]} />

        <BlogPostDetail post={post} />
      </div>
    </div>
  );
}
