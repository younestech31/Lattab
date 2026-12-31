import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { middleware } from '../middleware';
import { INDEXABLE_ROBOTS_HEADER, NOINDEX_ROBOTS_HEADER } from '../lib/seo/robots';

function run(pathname: string, method = 'GET') {
  return middleware(new NextRequest(`http://localhost${pathname}`, { method }));
}

test('static public routes are explicitly indexable; query variants and unknowns are not', () => {
  assert.equal(run('/services').headers.get('x-robots-tag'), INDEXABLE_ROBOTS_HEADER);
  assert.equal(run('/fr/contact').headers.get('x-robots-tag'), INDEXABLE_ROBOTS_HEADER);
  assert.equal(run('/blog?q=notaire').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
  assert.equal(run('/definitely-not-a-route').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
  assert.equal(run('/services', 'POST').headers.get('x-robots-tag'), NOINDEX_ROBOTS_HEADER);
});

test('dynamic article routes defer indexability to page metadata (no blanket header)', () => {
  assert.equal(run('/blog/guide-acte-de-vente-immobilier').headers.get('x-robots-tag'), null);
  assert.equal(run('/fr/nae/123456').headers.get('x-robots-tag'), null);
});

test('trailing-slash and uppercase variants 301 to the canonical lowercase path', () => {
  const slash = run('/blog/');
  assert.equal(slash.status, 301);
  assert.ok((slash.headers.get('location') ?? '').endsWith('/blog'));

  const upper = run('/BLOG');
  assert.equal(upper.status, 301);
  assert.ok((upper.headers.get('location') ?? '').endsWith('/blog'));
});

test('response CSP carries the per-request nonce forwarded to Next.js', () => {
  const res = run('/fr/contact');
  const nonce = res.headers.get('x-middleware-request-x-nonce');
  assert.ok(nonce, 'x-nonce should be forwarded on the request headers');
  const csp = res.headers.get('content-security-policy') ?? '';
  assert.ok(csp.includes(`'nonce-${nonce}'`), csp);
  assert.equal(res.headers.get('x-lang'), 'fr');
  assert.equal(run('/contact').headers.get('x-lang'), 'ar');
  // Nonce responses must never be shared-cached.
  assert.match(res.headers.get('cache-control') ?? '', /no-store/);
});
