import assert from 'node:assert/strict';
import test from 'node:test';
import { getIndexNowKey, pingIndexNow } from '../lib/utils/indexnow';

const originalFetch = globalThis.fetch;
const originalKey = process.env.INDEXNOW_KEY;

test.afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.INDEXNOW_KEY;
  else process.env.INDEXNOW_KEY = originalKey;
});

test('getIndexNowKey falls back to the documented public key and honors env override', () => {
  delete process.env.INDEXNOW_KEY;
  assert.equal(getIndexNowKey(), 'fa0c5260a1b1458b87b8ff3e7df53cf2');

  process.env.INDEXNOW_KEY = '  custom-key  ';
  assert.equal(getIndexNowKey(), 'custom-key');

  process.env.INDEXNOW_KEY = '   ';
  assert.equal(getIndexNowKey(), 'fa0c5260a1b1458b87b8ff3e7df53cf2');
});

test('pingIndexNow posts host/key/keyLocation/urlList and reports success', async () => {
  let capturedUrl = '';
  let capturedBody = '';
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedBody = String(init?.body ?? '');
    return new Response('ok', { status: 200 });
  }) as typeof fetch;

  const result = await pingIndexNow(['https://lattab.vercel.app/blog', 'https://lattab.vercel.app/fr/blog']);
  assert.equal(result.success, true);
  assert.equal(result.status, 200);
  assert.equal(capturedUrl, 'https://api.indexnow.org/indexnow');

  const payload = JSON.parse(capturedBody) as Record<string, unknown>;
  assert.equal(payload.host, 'lattab.vercel.app');
  assert.equal(payload.key, 'fa0c5260a1b1458b87b8ff3e7df53cf2');
  assert.equal(payload.keyLocation, 'https://lattab.vercel.app/fa0c5260a1b1458b87b8ff3e7df53cf2.txt');
  assert.deepEqual(payload.urlList, ['https://lattab.vercel.app/blog', 'https://lattab.vercel.app/fr/blog']);
});

test('pingIndexNow reports failure on non-2xx and on network errors', async () => {
  globalThis.fetch = (async () => new Response('bad', { status: 500 })) as typeof fetch;
  const failed = await pingIndexNow(['https://lattab.vercel.app/']);
  assert.equal(failed.success, false);
  assert.equal(failed.status, 500);

  globalThis.fetch = (async () => {
    throw new Error('network down');
  }) as typeof fetch;
  const errored = await pingIndexNow(['https://lattab.vercel.app/']);
  assert.equal(errored.success, false);
  assert.match(errored.error ?? '', /network down/);
});
