const wordpressHost = new URL(
  process.env.NEXT_PUBLIC_WORDPRESS_URL || 'https://wordpress.example.com',
).hostname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  eslint: {
    // ESLint v9 is incompatible with Next.js 14's built-in linting.
    // Run linting separately via `npm run lint`.
    ignoreDuringBuilds: true,
  },
  images: {
    // Explicitly enable modern formats so Next.js serves WebP (and AVIF when supported)
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: wordpressHost,
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'secure.gravatar.com',
        port: '',
        pathname: '/**',
      },
    ],
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline' ${process.env.NODE_ENV === 'development' ? "'unsafe-eval'" : ''} https://www.googletagmanager.com https://www.clarity.ms`,
              "worker-src 'self' blob:",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              `img-src 'self' https://lh3.googleusercontent.com https://${wordpressHost} https://secure.gravatar.com https://www.google-analytics.com https://www.googletagmanager.com data: blob:`,
              `connect-src 'self' https://${wordpressHost} https://huggingface.co https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://www.clarity.ms blob:`,
              "frame-src 'self' https://www.youtube.com https://player.vimeo.com",
              "frame-ancestors 'self'",
              "base-uri 'self'",
              "form-action 'self'",
              ...(process.env.NODE_ENV === 'production'
                ? ['upgrade-insecure-requests', 'block-all-mixed-content']
                : []),
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
