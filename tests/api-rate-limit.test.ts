import assert from 'node:assert/strict';
import test from 'node:test';
import { RateLimiter } from '../lib/contact/rateLimit';
import { checkApiRateLimit, getApiClientIp } from '../lib/utils/apiRateLimit';

function request(headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/calculator-data?wilaya=oran', { headers });
}

test('getApiClientIp prefers x-real-ip, then the last x-forwarded-for entry', () => {
  assert.equal(
    getApiClientIp(request({ 'x-real-ip': ' 203.0.113.9 ', 'x-forwarded-for': '198.51.100.1, 192.0.2.1' })),
    '203.0.113.9',
  );
  // First XFF entry is client-spoofable; Vercel appends the real peer last.
  assert.equal(getApiClientIp(request({ 'x-forwarded-for': '198.51.100.1, 192.0.2.1' })), '192.0.2.1');
  assert.equal(getApiClientIp(request()), '127.0.0.1');
});

test('checkApiRateLimit allows up to max, then returns a no-store 429 with Retry-After', async () => {
  const limiter = new RateLimiter({ windowMs: 60_000, max: 3 });
  assert.equal(checkApiRateLimit(request(), limiter), null);
  assert.equal(checkApiRateLimit(request(), limiter), null);
  assert.equal(checkApiRateLimit(request(), limiter), null);

  const blocked = checkApiRateLimit(request(), limiter);
  assert.ok(blocked, 'fourth request must be limited');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('cache-control'), 'no-store');
  const retryAfter = Number(blocked.headers.get('retry-after'));
  assert.ok(retryAfter >= 1 && retryAfter <= 60, `Retry-After: ${blocked.headers.get('retry-after')}`);
  assert.deepEqual(await blocked.json(), { error: 'Too many requests' });
});

test('peek does not consume quota, and quota is per-IP', () => {
  const limiter = new RateLimiter({ windowMs: 10_000, max: 1 });
  limiter.record('203.0.113.1', 0);
  // Blocked peek just before the window slides must not record a timestamp;
  // if it did, the key would still be blocked at t=10_001.
  assert.equal(limiter.peek('203.0.113.1', 9_999).allowed, false);
  assert.equal(limiter.peek('203.0.113.1', 10_001).allowed, true);
  assert.equal(limiter.peek('203.0.113.2', 0).allowed, true, 'a different IP has its own bucket');

  // End-to-end wiring: second hit from the same IP is 429, another IP passes.
  const wiring = new RateLimiter({ windowMs: 60_000, max: 1 });
  const ipA = () => request({ 'x-real-ip': '203.0.113.1' });
  const ipB = () => request({ 'x-real-ip': '203.0.113.2' });
  assert.equal(checkApiRateLimit(ipA(), wiring), null);
  assert.ok(checkApiRateLimit(ipA(), wiring), 'second hit from same IP is blocked');
  assert.equal(checkApiRateLimit(ipB(), wiring), null);
});
