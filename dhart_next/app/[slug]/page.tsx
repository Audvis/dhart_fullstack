import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPageBySlugServer,
  getAllPageSlugs,
} from "@/src/modules/pages/services/pages_server";
import { stripHTML } from "@/src/lib/security/sanitize";
import WordPressPageContent from "@/src/modules/pages/components/WordPressPageContent";

const SITE_URL = "https://dhart1111.com";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateStaticParams() {
  try {
    return await getAllPageSlugs();
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getPageBySlugServer(params.slug);

  if (!page) {
    return {
      title: "Página no encontrada - Dhart 11:11",
    };
  }

  const title = stripHTML(page.title.rendered);
  const description = stripHTML(page.excerpt.rendered).slice(0, 160);
  const imageUrl = page._embedded?.["wp:featuredmedia"]?.[0]?.source_url;

  return {
    title: `${title} - Dhart 11:11`,
    description,
    alternates: {
      canonical: `${SITE_URL}/${page.slug}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${page.slug}`,
      siteName: "Dhart 11:11",
      type: "website",
      locale: "es_ES",
      ...(imageUrl && {
        images: [
          {
            url: imageUrl,
            width: page._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.width,
            height: page._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.height,
            alt: stripHTML(page.title.rendered),
          },
        ],
      }),
    },
  };
}

export default async function WordPressPage({ params }: PageProps) {
  const page = await getPageBySlugServer(params.slug);

  if (!page) {
    notFound();
  }

  const title = stripHTML(page.title.rendered);
  const description = stripHTML(page.excerpt.rendered).slice(0, 160);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: `${SITE_URL}/${page.slug}`,
    publisher: {
      "@type": "Organization",
      name: "Dhart 11:11",
      url: SITE_URL,
    },
    datePublished: page.date_gmt,
    dateModified: page.modified_gmt,
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-background-light dark:bg-background-dark">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 py-4 mb-6">
          <Link
            className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm font-medium"
            href="/"
          >
            Home
          </Link>
          <span className="text-gray-600 dark:text-gray-400 text-sm">/</span>
          <span className="text-gray-900 dark:text-gray-100 text-sm font-medium line-clamp-1">
            {title}
          </span>
        </nav>

        <WordPressPageContent page={page} />
      </div>
    </div>
  );
}
