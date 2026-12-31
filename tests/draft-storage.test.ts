import assert from 'node:assert/strict';
import test from 'node:test';
import { DRAFT_TTL_MS, clearDraft, loadDraft, saveDraft } from '../lib/forms/draftStorage';

const store = new Map<string, string>();
const fakeWindow = {
  localStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  },
};
(globalThis as unknown as { window: unknown }).window = fakeWindow;

test('draft round-trips through localStorage', () => {
  assert.equal(saveDraft('gn17', { nif: '12345678901234567890' }), true);
  const loaded = loadDraft<{ nif: string }>('gn17');
  assert.equal(loaded?.data.nif, '12345678901234567890');
  assert.ok(!Number.isNaN(Date.parse(loaded?.savedAt ?? '')));
});

test('drafts older than the TTL expire and are deleted', () => {
  const staleSavedAt = new Date(Date.now() - DRAFT_TTL_MS - 1000).toISOString();
  store.set(
    'lattab:form-draft:gn31',
    JSON.stringify({ version: 1, savedAt: staleSavedAt, data: { nif: '999' } }),
  );
  assert.equal(loadDraft('gn31'), null);
  assert.equal(store.has('lattab:form-draft:gn31'), false);

  const freshSavedAt = new Date(Date.now() - 1000).toISOString();
  store.set(
    'lattab:form-draft:gn8',
    JSON.stringify({ version: 1, savedAt: freshSavedAt, data: { nif: '111' } }),
  );
  assert.equal(loadDraft<{ nif: string }>('gn8')?.data.nif, '111');
});

test('corrupt or wrong-version drafts load as null instead of throwing', () => {
  store.set('lattab:form-draft:gn51', 'not json{{{');
  assert.equal(loadDraft('gn51'), null);

  store.set(
    'lattab:form-draft:gn51',
    JSON.stringify({ version: 99, savedAt: new Date().toISOString(), data: {} }),
  );
  assert.equal(loadDraft('gn51'), null);
});

test('clearDraft removes the draft; parseData can reject stored shapes', () => {
  saveDraft('gn17', { nif: '1' });
  clearDraft('gn17');
  assert.equal(loadDraft('gn17'), null);

  saveDraft('gn17', { nif: '2' });
  assert.equal(loadDraft('gn17', () => null), null);
});
