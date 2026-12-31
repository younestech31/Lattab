import { SPECULATION_RULES_CSP_HASH } from './speculationRules';

/**
 * CSP directives shared by static/ISR public pages and dynamic (nonce-based)
 * responses. All directives other than the inline-script allowance are
 * identical in both modes: HSTS, nosniff, referrer and permissions policies
 * live in next.config.ts and are untouched.
 *
 * Static/ISR HTML is shared-cached, so it cannot carry a per-request nonce.
 * Its inline scripts are Next.js's own hydration payload, JSON-LD blocks and
 * speculation rules. Dynamic responses keep strict nonce-based CSP plus the
 * exact hash of the static speculation-rules block.
 */
export function buildCsp({ nonce, isProd }: { nonce?: string; isProd: boolean }): string {
  const scriptSrc = nonce
    ? `'self' 'nonce-${nonce}' ${SPECULATION_RULES_CSP_HASH}`
    : `'self' 'unsafe-inline'`;

  return [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${isProd ? "'self'" : "*"}`,
    isProd ? 'upgrade-insecure-requests' : '',
    'font-src \'self\' data:',
    'img-src \'self\' data: blob: https://www.google.com https://maps.googleapis.com https://maps.gstatic.com',
    // 'unsafe-inline' is still required here: several components use React
    // style attributes (progress widths, honeypot positioning, table widths)
    // and motion/framer-motion injects a runtime <style> element.
    "style-src 'self' 'unsafe-inline'",
    `script-src ${scriptSrc}`,
    `connect-src ${isProd ? "'self' https://va.vercel-insights.com" : "'self' ws: wss: http: https:"}`,
    "frame-src 'self' https://www.google.com https://maps.google.com https://maps.googleapis.com",
  ]
    .filter(Boolean)
    .join('; ');
}

export const PUBLIC_SHARED_CACHE_CONTROL =
  'public, s-maxage=3600, stale-while-revalidate=86400';
export const PRIVATE_NO_STORE_CACHE_CONTROL =
  'private, no-store, max-age=0, must-revalidate';
