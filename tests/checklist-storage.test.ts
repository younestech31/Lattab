import assert from 'node:assert/strict';
import test from 'node:test';
import { CHECKLIST_TTL_MS, parseStoredChecklist } from '../lib/utils/checklistStorage';

test('parseStoredChecklist accepts the versioned format', () => {
  const raw = JSON.stringify({ v: 1, savedAt: new Date().toISOString(), state: { '0': true, '2': false } });
  assert.deepEqual(parseStoredChecklist(raw, 3), { '0': true, '2': false });
});

test('parseStoredChecklist accepts legacy plain-map payloads', () => {
  assert.deepEqual(parseStoredChecklist(JSON.stringify({ '1': true }), 3), { '1': true });
});

test('parseStoredChecklist rejects expired, corrupt, and out-of-range payloads', () => {
  const expired = JSON.stringify({
    v: 1,
    savedAt: new Date(Date.now() - CHECKLIST_TTL_MS - 1000).toISOString(),
    state: { '0': true },
  });
  assert.equal(parseStoredChecklist(expired, 3), null);
  assert.equal(parseStoredChecklist('not json', 3), null);
  assert.equal(parseStoredChecklist(JSON.stringify(['0']), 3), null);
  assert.equal(parseStoredChecklist(null, 3), null);
  // Out-of-range indices and non-boolean values are dropped, not trusted.
  assert.deepEqual(
    parseStoredChecklist(JSON.stringify({ '0': true, '99': true, '1': 'yes' }), 3),
    { '0': true },
  );
});
