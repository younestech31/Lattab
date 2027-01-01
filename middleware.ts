import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRobotsHeader } from '@/lib/seo/robots';
import {
  buildCsp,
  PRIVATE_NO_STORE_CACHE_CONTROL,
  PUBLIC_SHARED_CACHE_CONTROL,
} from '@/lib/seo/csp';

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

  // Language detection based strictly on URL prefix (/fr = French, / = Arabic)
  const lang = url.pathname === '/fr' || url.pathname.startsWith('/fr/') ? 'fr' : 'ar';
  requestHeaders.set('x-lang', lang);
  requestHeaders.set('x-pathname', url.pathname);

  const isProd = process.env.NODE_ENV === 'production';
  const hasSearchParams = url.searchParams.size > 0;
  // Public static/ISR HTML is shared-cached with a static CSP. Per-request
  // nonces (and no-store) are reserved for genuinely dynamic responses such
  // as query-string search variants or non-GET/HEAD requests.
  const isSharedCacheable = (request.method === 'GET' || request.method === 'HEAD') && !hasSearchParams;
  const nonce = isSharedCacheable ? undefined : btoa(crypto.randomUUID());

  if (nonce) {
    requestHeaders.set('x-nonce', nonce);
  }

  const cspHeader = buildCsp({ nonce, isProd });
  if (nonce) {
    // Next.js reads the CSP on the forwarded request to nonce its own
    // framework and streaming bootstrap scripts on dynamic renders.
    requestHeaders.set('Content-Security-Policy', cspHeader);
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('x-lang', lang);
  response.headers.set('Content-Security-Policy', cspHeader);

  // One shared helper sets the same robots directive for GET and HEAD.
  response.headers.set('X-Robots-Tag', getRobotsHeader({
    method: request.method,
    pathname: url.pathname,
    hasSearchParams,
  }));

  response.headers.set(
    'Cache-Control',
    isSharedCacheable ? PUBLIC_SHARED_CACHE_CONTROL : PRIVATE_NO_STORE_CACHE_CONTROL,
  );

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|fonts|favicon.ico|robots.txt|sitemap.xml|nae-sitemap.xml|.*\\.(?:ico|png|jpg|jpeg|webp|svg|txt|xml|ttf|woff|woff2|eot|otf)).*)'],
};
