const CONTENT_LINE_WIDTHS = ['100%', '92%', '84%', '97%', '88%', '94%', '81%', '90%'];

export default function BlogDetailLoader() {
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs skeleton */}
        <div className="flex gap-2 py-4 mb-6">
          <div className="h-4 w-12 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-4 w-2 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="h-4 w-10 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-4 w-2 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="h-4 w-40 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        </div>

        {/* Categories skeleton */}
        <div className="flex gap-2 mb-4">
          <div className="h-6 w-20 bg-gray-200 dark:bg-gray-800 rounded-full relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-6 w-24 bg-gray-200 dark:bg-gray-800 rounded-full relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        </div>

        {/* Title skeleton */}
        <div className="space-y-3 mb-6">
          <div className="h-10 w-full bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-10 w-3/4 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        </div>

        {/* Meta skeleton */}
        <div className="flex items-center gap-4 mb-8">
          <div className="h-10 w-10 bg-gray-200 dark:bg-gray-800 rounded-full relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
        </div>

        {/* Featured image skeleton */}
        <div className="aspect-video w-full bg-gray-200 dark:bg-gray-800 rounded-xl mb-10 relative overflow-hidden">
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </div>

        {/* Content skeleton */}
        <div className="space-y-4">
          {CONTENT_LINE_WIDTHS.map((width, i) => (
            <div
              key={i}
              className="h-4 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden"
              style={{ width }}
            >
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
