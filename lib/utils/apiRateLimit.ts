import { NextResponse } from 'next/server';
import { RateLimiter } from '@/lib/contact/rateLimit';

/**
 * Best-effort per-IP abuse brake for the public (unauthenticated) APIs.
 * Same in-memory sliding-window design as the contact-form limiter
 * (`lib/contact/rateLimit.ts`): per-process, bounded, not a distributed
 * quota. Limits are generous enough for normal browsing (the calculator
 * and NAE workspace issue a handful of requests per page view) while
 * stopping naive scraping/DoS loops.
 */
export const calculatorRateLimiter = new RateLimiter({ windowMs: 60_000, max: 120 });
export const naeRateLimiter = new RateLimiter({ windowMs: 60_000, max: 120 });
export const naeAnalyzeRateLimiter = new RateLimiter({ windowMs: 60_000, max: 60 });

/**
 * Client IP identification — mirrors `app/actions/appointment.ts`:
 * prefer `x-real-ip` (platform-set, not client-controllable on Vercel),
 * fall back to the *last* `x-forwarded-for` entry (the first is spoofable).
 */
export function getApiClientIp(request: Request): string {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get('x-forwarded-for');
  const last = forwardedFor?.split(',').pop()?.trim();
  return last || '127.0.0.1';
}

/**
 * Returns a 429 response when the caller exceeds the limiter, else `null`.
 * Quota is consumed only for requests that pass (record-then-serve), so
 * rejected floods do not extend their own window.
 */
export function checkApiRateLimit(request: Request, limiter: RateLimiter): NextResponse | null {
  const ip = getApiClientIp(request);
  const check = limiter.peek(ip);
  if (!check.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'Cache-Control': 'no-store',
          ...(check.retryAfterSeconds
            ? { 'Retry-After': String(check.retryAfterSeconds) }
            : {}),
        },
      },
    );
  }
  limiter.record(ip);
  return null;
}
