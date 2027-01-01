import type {NextConfig} from 'next';

const isProd = process.env.NODE_ENV === 'production';

// The nonce-based CSP is set by middleware.ts. Keep only non-CSP headers here
// so Next.js response headers cannot override the per-request nonce policy.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // No `preload`: submitting a *.vercel.app deployment to the HSTS preload
  // list would have outsized, hard-to-reverse consequences for a shared domain.
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        // Public HTML page routes share the ISR/CDN cache. Middleware narrows
        // this to private/no-store for query variants and non-GET/HEAD requests.
        source: '/((?!api/|.*\\..*).*)',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=3600, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/(.*)\\.(ico|png|jpg|jpeg|webp|avif|svg|woff2|woff)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          // No `preload` here either — see the note on `securityHeaders`
          // above. Asset responses must not contradict the main policy.
          ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Keep legacy root-locale URLs from becoming broken internal links.
      // The switcher itself already maps "/" to "/fr"; these rules also
      // cover links emitted by an older deployment.
      {
        source: '/fr/index',
        destination: '/fr',
        permanent: true,
      },
      {
        source: '/index',
        destination: '/',
        permanent: true,
      },
      {
        source: '/fr/blog/guide-acte-de-vente-immobilier',
        destination: '/fr/blog/acte-de-vente-immobilier-oran',
        statusCode: 301,
      },
      {
        source: '/blog/acte-de-vente-immobilier-oran',
        destination: '/blog/guide-acte-de-vente-immobilier',
        statusCode: 301,
      },
      {
        source: '/blog/fr/:slug',
        destination: '/fr/blog/:slug',
        statusCode: 301,
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    deviceSizes: [390, 640, 768, 1024, 1200, 1920],
    imageSizes: [48, 96, 192, 384],
    formats: ['image/avif', 'image/webp'],
    qualities: [75],
    minimumCacheTTL: 604800,
    remotePatterns: [],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  outputFileTracingIncludes: {
    '/**': ['./content/**/*', './public/fonts/**/*'],
  },
};

export default nextConfig;
