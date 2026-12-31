import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { middleware } from '../middleware';
import { INDEXABLE_ROBOTS_HEADER, NOINDEX_ROBOTS_HEADER } from '../lib/seo/robots';
import { SPECULATION_RULES, SPECULATION_RULES_CSP_HASH } from '../lib/seo/speculationRules';

function run(pathname: string, method = 'GET') {
  return middleware(new NextRequest(`http://localhost${pathname}`, { method }));
}

test('GET and HEAD share the same indexable robots header on public HTML routes', () => {
  for (const pathname of ['/', '/blog', '/fr', '/nae/101101', '/fr/nae/101101', '/services']) {
    const get = run(pathname, 'GET');
    const head = run(pathname, 'HEAD');
    assert.equal(get.headers.get('x-robots-tag'), INDEXABLE_ROBOTS_HEADER, pathname);
    assert.equal(head.headers.get('x-robots-tag'), get.headers.get('x-robots-tag'), `${pathname} HEAD`);
  }

  assert.equal(run('/blog?q=notaire').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
  assert.equal(run('/definitely-not-a-route').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
  assert.equal(run('/nae/000000').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
});

test('public static/ISR HTML is shared-cacheable; query and non-GET responses are not', () => {
  const shared = run('/fr/contact');
  assert.match(shared.headers.get('cache-control') ?? '', /public, s-maxage=3600/);
  assert.equal(shared.headers.get('x-middleware-request-x-nonce'), null);
  assert.ok(!(shared.headers.get('content-security-policy') ?? '').includes('nonce-'));

  for (const [pathname, method] of [['/blog?q=notaire', 'GET'], ['/contact', 'POST']] as const) {
    const dynamic = run(pathname, method);
    assert.match(dynamic.headers.get('cache-control') ?? '', /no-store/);
    const nonce = dynamic.headers.get('x-middleware-request-x-nonce');
    assert.ok(nonce, `x-nonce should be forwarded for ${method} ${pathname}`);
    assert.ok((dynamic.headers.get('content-security-policy') ?? '').includes(`'nonce-${nonce}'`));
  }
});

test('CSP keeps all security directives on both static and dynamic responses', () => {
  const csp = run('/fr/contact').headers.get('content-security-policy') ?? '';
  const isProd = process.env.NODE_ENV === 'production';
  for (const directive of [
    "default-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${isProd ? "'self'" : '*'}`,
    ...(isProd ? ['upgrade-insecure-requests'] : []),
    "style-src 'self' 'unsafe-inline'",
    `connect-src ${isProd ? "'self' https://va.vercel-insights.com" : "'self' ws: wss: http: https:"}`,
  ]) {
    assert.ok(csp.includes(directive), `Missing ${directive} in ${csp}`);
  }

  const expectedHash = `sha256-${createHash('sha256').update(SPECULATION_RULES).digest('base64')}`;
  assert.equal(SPECULATION_RULES_CSP_HASH, expectedHash);
  assert.ok(run('/blog?q=x').headers.get('content-security-policy')?.includes(expectedHash));
  assert.equal(run('/fr/contact').headers.get('x-lang'), 'fr');
  assert.equal(run('/contact').headers.get('x-lang'), 'ar');
});

test('trailing-slash and uppercase variants 301 to the canonical lowercase path', () => {
  const slash = run('/blog/');
  assert.equal(slash.status, 301);
  assert.ok((slash.headers.get('location') ?? '').endsWith('/blog'));

  const upper = run('/BLOG');
  assert.equal(upper.status, 301);
  assert.ok((upper.headers.get('location') ?? '').endsWith('/blog'));
});
