import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Consolidated service hubs, see hubRedirects in lib/data/appliances.ts.
  // Moved hubs, see hubPathOverrides there. Destinations are never redirected
  // themselves, so every rule is a single hop; the query string is kept.
  async redirects() {
    return [
      // Our old project's production alias served the whole site with 200 and was
      // seen in Google's index. Exact host only: per-deployment preview URLs
      // (hprime-gym-site-<hash>-<team>.vercel.app) stay reachable for deploy checks.
      // Vercel's domain redirect cannot target a domain outside the project, and
      // www.hprime-gym.com lives in the client's Vercel account. Path and query kept.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'hprime-gym-site\\.vercel\\.app' }],
        destination: 'https://www.hprime-gym.com/:path*',
        permanent: true,
      },
      {
        source: '/services/stationary-bike-repair',
        destination: '/services/spin-bike-repair',
        permanent: true,
      },
      {
        source: '/services/treadmill-repair',
        destination: '/services/treadmill-repair-denver',
        permanent: true,
      },
      {
        source: '/services/rowing-machine-repair',
        destination: '/services/rowing-machine-repair-denver',
        permanent: true,
      },
      {
        source: '/services/weight-machine-repair',
        destination: '/services/weight-machine-repair-denver',
        permanent: true,
      },
    ];
  },

  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
        ],
      },
      {
        // Preview deployments must never be indexed: the canonical points at the
        // production domain, but the alias is still crawlable on its own.
        source: '/:path*',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow',
          },
        ],
      },
    ];
  },

  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
