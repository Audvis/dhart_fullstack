import { Card } from '@/src/shared/ui/atoms';

export default function BlogListLoader() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} padding={false} className="overflow-hidden">
          {/* Image skeleton */}
          <div className="aspect-video bg-gray-200 dark:bg-gray-800 relative overflow-hidden">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          </div>
          {/* Content skeleton */}
          <div className="p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-5 w-16 bg-gray-200 dark:bg-gray-800 rounded-full relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
              <div className="h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
            </div>
            <div className="h-6 w-full bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
            <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
              <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-800 rounded relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
