import assert from 'node:assert/strict';
import test from 'node:test';
import { readJsonBody } from '../lib/utils/requestBody';

const encoder = new TextEncoder();

test('parses a valid JSON request within the byte limit', async () => {
  const request = new Request('http://localhost/api/nae/search', {
    method: 'POST',
    body: JSON.stringify({ q: 'notaire', lang: 'fr' }),
  });

  const result = await readJsonBody(request, 128);
  assert.deepEqual(result, { ok: true, data: { q: 'notaire', lang: 'fr' } });
});

test('rejects malformed JSON and invalid UTF-8', async () => {
  const malformed = await readJsonBody(new Request('http://localhost', {
    method: 'POST',
    body: '{not json}',
  }));
  assert.deepEqual(malformed, { ok: false, status: 400, error: 'Invalid JSON body' });

  const invalidUtf8 = {
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array([0xc3, 0x28]));
        controller.close();
      },
    }),
  } as Request;
  assert.deepEqual(
    await readJsonBody(invalidUtf8),
    { ok: false, status: 400, error: 'Invalid JSON body' },
  );
});

test('returns 413 and cancels the stream as soon as actual bytes exceed the limit', async () => {
  let cancelled = false;
  const request = {
    // Deliberately misleading: the actual stream exceeds the stated length.
    headers: new Headers({ 'content-length': '1' }),
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode('{"a":'));
        controller.enqueue(encoder.encode('"long value"}'));
      },
      cancel() {
        cancelled = true;
      },
    }),
  } as Request;

  const result = await readJsonBody(request, 8);
  assert.deepEqual(result, { ok: false, status: 413, error: 'Request body too large' });
  assert.equal(cancelled, true, 'the oversized stream must be cancelled, not fully consumed');
});

test('accepts a body exactly at the configured byte limit', async () => {
  const body = '{"a":1}';
  const result = await readJsonBody(new Request('http://localhost', {
    method: 'POST',
    body,
  }), encoder.encode(body).byteLength);

  assert.deepEqual(result, { ok: true, data: { a: 1 } });
});

test('rejects an empty request body', async () => {
  const result = await readJsonBody(new Request('http://localhost', { method: 'POST' }));
  assert.deepEqual(result, { ok: false, status: 400, error: 'Invalid JSON body' });
});
