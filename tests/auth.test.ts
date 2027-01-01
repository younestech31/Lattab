import assert from 'node:assert/strict';
import test from 'node:test';
import { validateBearerAuth } from '../lib/utils/auth';

function requestWithAuth(auth?: string): Request {
  return new Request('http://localhost/api/index-now', {
    headers: auth ? { Authorization: auth } : {},
  });
}

test('validateBearerAuth accepts the exact bearer token', () => {
  assert.equal(validateBearerAuth(requestWithAuth('Bearer s3cret'), 's3cret'), true);
});

test('validateBearerAuth rejects wrong, missing, and malformed tokens', () => {
  assert.equal(validateBearerAuth(requestWithAuth('Bearer wrong'), 's3cret'), false);
  assert.equal(validateBearerAuth(requestWithAuth(), 's3cret'), false);
  assert.equal(validateBearerAuth(requestWithAuth('s3cret'), 's3cret'), false);
  assert.equal(validateBearerAuth(requestWithAuth('Bearer s3cret-extra'), 's3cret'), false);
  assert.equal(validateBearerAuth(requestWithAuth('Bearer s3cre'), 's3cret'), false);
});

test('validateBearerAuth fails closed on empty/blank secret', () => {
  assert.equal(validateBearerAuth(requestWithAuth('Bearer '), ''), false);
  assert.equal(validateBearerAuth(requestWithAuth('Bearer x'), '   '), false);
  assert.equal(validateBearerAuth(requestWithAuth('Bearer undefined'), undefined as unknown as string), false);
});
