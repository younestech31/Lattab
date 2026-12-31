import { timingSafeEqual } from 'node:crypto';

/**
 * Validates Bearer token authentication against a required secret.
 * Fails closed (returns false) if the secret is not configured to prevent silent auth bypass.
 * Uses a constant-time comparison so the secret cannot be recovered
 * byte-by-byte via response timing.
 * @returns boolean - true if valid, false otherwise. Does not throw.
 */
export function validateBearerAuth(
  request: Request,
  secret: string = process.env.CRON_SECRET ?? ''
): boolean {
  if (!secret || secret.trim() === '') {
    // Fail closed: if no secret is configured, deny all requests.
    // This prevents auth bypass on misconfigured environments.
    console.error('[auth] validateBearerAuth called with empty secret — denying request. Set CRON_SECRET env var.');
    return false;
  }
  const auth = request.headers.get('Authorization');
  if (!auth) return false;

  const expected = Buffer.from(`Bearer ${secret}`, 'utf8');
  const actual = Buffer.from(auth, 'utf8');
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
