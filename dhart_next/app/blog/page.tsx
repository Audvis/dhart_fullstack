import type { Metadata } from "next";
import Link from "next/link";
import { getPostsServer } from "@/src/modules/blog/services/posts_server";
import { Breadcrumbs } from "@/src/shared/ui/molecules";
import { buttonVariants } from "@/src/shared/ui/atoms";
import BlogPageContent from "@/src/modules/blog/components/BlogPageContent";

const SITE_URL = "https://dhart1111.com";

export const metadata: Metadata = {
  title: "Blog - Dhart 11:11 | Historias, Arte y Estilo",
  description:
    "Historias, inspiracion y actualizaciones del mundo de Dhart 11:11. Explora nuestro proceso creativo y conoce mas sobre nuestra marca.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Blog - Dhart 11:11 | Historias, Arte y Estilo",
    description:
      "Historias, inspiracion y actualizaciones del mundo de Dhart 11:11.",
    url: `${SITE_URL}/blog`,
    siteName: "Dhart 11:11",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog - Dhart 11:11 | Historias, Arte y Estilo",
    description:
      "Historias, inspiracion y actualizaciones del mundo de Dhart 11:11.",
  },
};

export default async function Blog() {
  let posts: Awaited<ReturnType<typeof getPostsServer>> = [];
  try {
    posts = await getPostsServer({ per_page: 10, orderby: "date", order: "desc" });
  } catch {
    // If WordPress is unreachable, show empty state
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      {/* Hero Section */}
      <div className="w-full bg-gradient-to-br from-primary/10 to-background-light dark:to-background-dark border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <h1 className="text-5xl sm:text-6xl font-black mb-6 tracking-tight">
            Nuestro Blog
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Historias, inspiracion y actualizaciones del mundo de Dhart 11:11.
            Explora nuestro proceso creativo y conoce mas sobre nuestra marca.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />

        <BlogPageContent posts={posts} />

        {/* Newsletter Section */}
        <div className="mt-16 bg-gradient-to-br from-primary/10 to-background-light dark:to-background-dark rounded-2xl p-8 sm:p-12 text-center border border-gray-200 dark:border-gray-800">
          <span className="material-symbols-outlined text-primary text-5xl mb-4">
            mail
          </span>
          <h2 className="text-3xl font-black mb-4">
            Suscribete a Nuestro Newsletter
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
            Recibe las ultimas historias, lanzamientos y ofertas exclusivas
            directamente en tu bandeja de entrada.
          </p>
          <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="tu@email.com"
              className="flex-1 px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-background-dark focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <button
              type="submit"
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              Suscribirse
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
