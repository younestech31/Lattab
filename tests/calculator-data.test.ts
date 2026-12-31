import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { GET } from '../app/api/calculator-data/route';

function request(query: string, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest(`http://localhost/api/calculator-data?${query}`, { headers });
}

test('returns price data, communes, resolved region, and a strong ETag', async () => {
  const res = await GET(request('wilaya=tindouf&mode=sale'));
  assert.equal(res.status, 200);
  const body = (await res.json()) as { data: unknown; communes: string[]; regionId: string | null };
  assert.ok(Array.isArray(body.communes) && body.communes.length > 0);
  assert.ok(body.communes.includes(body.regionId as string));
  const etag = res.headers.get('etag');
  assert.ok(etag?.startsWith('"tindouf-sale-'), etag ?? 'missing etag');
});

test('If-None-Match with the current ETag yields 304 with no body', async () => {
  const first = await GET(request('wilaya=tindouf&mode=sale'));
  const etag = first.headers.get('etag');
  assert.ok(etag);

  const second = await GET(request('wilaya=tindouf&mode=sale', { 'If-None-Match': etag }));
  assert.equal(second.status, 304);
  assert.equal(await second.text(), '');
});

test('ETag stays a well-formed quoted string when the commune name contains quotes', async () => {
  // Oran's default commune is D'ORAN PARTIE "EST" ... — raw interpolation used
  // to produce a malformed opaque-tag.
  const res = await GET(request('wilaya=oran&mode=sale'));
  const etag = res.headers.get('etag');
  assert.ok(etag, 'missing etag');
  assert.match(etag, /^"[^"]*"$/, `malformed etag: ${etag}`);
});

test('ETag differs between sale and rent modes and across wilayas', async () => {
  const sale = await GET(request('wilaya=tindouf&mode=sale'));
  const rent = await GET(request('wilaya=tindouf&mode=rent'));
  const other = await GET(request('wilaya=oran&mode=sale'));
  assert.equal(rent.status, 200);
  assert.notEqual(sale.headers.get('etag'), rent.headers.get('etag'));
  assert.notEqual(sale.headers.get('etag'), other.headers.get('etag'));
});

test('unknown region falls back to the first commune and reports it as regionId', async () => {
  const res = await GET(request('wilaya=tindouf&mode=sale&region=ZZZ-unknown'));
  assert.equal(res.status, 200);
  const body = (await res.json()) as { communes: string[]; regionId: string | null };
  assert.equal(body.regionId, body.communes[0]);
});

test('invalid wilaya is rejected with 400', async () => {
  const res = await GET(request('wilaya=not-a-wilaya&mode=sale'));
  assert.equal(res.status, 400);
});
