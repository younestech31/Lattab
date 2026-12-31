import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRobotsHeader } from '@/lib/seo/robots';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Bypass internal Next.js assets, API routes, static files, fonts, images, and public documents
  if (
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/fonts/') ||
    /\.(ttf|otf|woff|woff2|eot|png|jpg|jpeg|webp|svg|ico|txt|xml|pdf)$/i.test(url.pathname)
  ) {
    return NextResponse.next();
  }

  // 1. Remove trailing slashes (except root)
  if (url.pathname !== '/' && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.slice(0, -1);
    return NextResponse.redirect(new URL(url.pathname + url.search, url.origin), { status: 301 });
  }

  // 2. Enforce lowercase URLs (prevents duplicate content)
  const lowercasePath = url.pathname.toLowerCase();
  if (url.pathname !== lowercasePath) {
    url.pathname = lowercasePath;
    return NextResponse.redirect(new URL(url.pathname + url.search, url.origin), { status: 301 });
  }

  const requestHeaders = new Headers(request.headers);

  // Generate one fresh nonce and make the matching CSP visible to Next.js
  // before rendering. Next.js reads the nonce from the forwarded CSP header
  // and applies it to its framework and streaming bootstrap scripts.
  const nonce = btoa(crypto.randomUUID());
  requestHeaders.set('x-nonce', nonce);

  // Language detection based strictly on URL prefix (/fr = French, / = Arabic)
  let lang = 'ar';
  if (url.pathname.startsWith('/fr') && (url.pathname === '/fr' || url.pathname.startsWith('/fr/'))) {
    lang = 'fr';
  } else {
    lang = 'ar';
  }

  requestHeaders.set('x-lang', lang);
  requestHeaders.set('x-pathname', url.pathname);

  const isProd = process.env.NODE_ENV === 'production';
  const cspHeader = [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${isProd ? "'self'" : "*"}`,
    isProd ? "upgrade-insecure-requests" : "",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https://www.google.com https://maps.googleapis.com https://maps.gstatic.com",
    // 'unsafe-inline' is still required here: several components use React
    // style attributes (progress widths, honeypot positioning, table widths)
    // and motion/framer-motion injects a runtime <style> element. Removing it
    // is only safe once those usages are migrated to classes/nonce'd styles.
    "style-src 'self' 'unsafe-inline'",
    `script-src ${isProd ? `'self' 'nonce-${nonce}'` : `'self' 'unsafe-eval' 'nonce-${nonce}'`}`,
    `connect-src ${isProd ? "'self' https://va.vercel-insights.com" : "'self' ws: wss: http: https:"}`,
    "frame-src 'self' https://www.google.com https://maps.google.com https://maps.googleapis.com",
  ]
    .filter(Boolean)
    .join('; ');

  // Critical: Next.js must receive the CSP on the request to nonce its own
  // inline scripts. Setting it only on the outgoing response is insufficient.
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('x-lang', lang);
  response.headers.set('Content-Security-Policy', cspHeader);

  // Query-string variants and non-GET requests must never be indexed.
  const hasSearchParams = url.searchParams.size > 0;
  const robotsHeader = getRobotsHeader({
    method: request.method,
    pathname: url.pathname,
    hasSearchParams,
  });
  if (robotsHeader) {
    response.headers.set('X-Robots-Tag', robotsHeader);
  }

  // Nonce-based CSP requires per-request dynamic HTML. Do not let a shared
  // CDN cache reuse a response body/nonce pair across visitors. Versioned
  // Next.js assets and public files bypass this middleware and remain cacheable.
  response.headers.set('Cache-Control', 'private, no-store, max-age=0, must-revalidate');

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|fonts|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:ico|png|jpg|jpeg|webp|svg|txt|xml|ttf|woff|woff2|eot|otf)).*)'],
};
