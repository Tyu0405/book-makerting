import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compress: false,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_MEDIA_HOST || 'bm-media.s3.ap-southeast-2.amazonaws.com',
      },
      ...(process.env.NODE_ENV !== 'production'
        ? [
            {
              protocol: 'http' as const,
              hostname: 'localhost',
              port: '5000',
              pathname: '/**',
            },
            {
              protocol: 'http' as const,
              hostname: '127.0.0.1',
              port: '5000',
              pathname: '/**',
            },
          ]
        : []),
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async rewrites() {
    if (process.env.NODE_ENV !== 'production') {
      return [
        {
          source: '/api/:path*',
          destination: 'http://localhost:5000/api/:path*',
        },
        {
          source: '/go/:path*',
          destination: 'http://localhost:5000/go/:path*',
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
