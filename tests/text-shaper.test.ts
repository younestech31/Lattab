import assert from 'node:assert/strict';
import test from 'node:test';
import { hasArabic, isArabicChar, shapeArabicForPdf } from '../lib/forms/textShaper';
import { digitsOnly, normalizeDigits } from '../lib/forms/normalizeDigits';

test('normalizeDigits converts Arabic-Indic and Eastern Arabic-Indic digits', () => {
  assert.equal(normalizeDigits('٠١٢٣٤٥٦٧٨٩'), '0123456789');
  assert.equal(normalizeDigits('۰۱۲۳۴۵۶۷۸۹'), '0123456789');
  assert.equal(normalizeDigits('abc123'), 'abc123');
  assert.equal(digitsOnly('NIF: ٠١٢٣-٤٥٦'), '0123456');
});

test('hasArabic / isArabicChar detect Arabic blocks only', () => {
  assert.equal(hasArabic('مرحبا'), true);
  assert.equal(hasArabic('Hello 123'), false);
  assert.equal(isArabicChar('م'), true);
  assert.equal(isArabicChar('A'), false);
  assert.equal(isArabicChar(''), false);
});

test('shapeArabicForPdf passes Latin/numbers through trimmed', () => {
  assert.equal(shapeArabicForPdf('  Hello 123  '), 'Hello 123');
  assert.equal(shapeArabicForPdf(''), '');
});

test('shapeArabicForPdf shapes Arabic into presentation forms (non-empty, no raw Arabic letters)', () => {
  const shaped = shapeArabicForPdf('محمد');
  assert.ok(shaped.length > 0);
  // Shaped output uses Presentation Forms-B (U+FE80–U+FEFF), not raw letters.
  assert.ok(/[\uFE80-\uFEFF]/.test(shaped), shaped);
  assert.ok(!/[؀-ۿ]/.test(shaped), 'raw Arabic letters must be shaped away');
});

test('shapeArabicForPdf preserves Latin tokens around Arabic', () => {
  const shaped = shapeArabicForPdf('وهران Oran 31');
  assert.ok(shaped.includes('Oran'), shaped);
  assert.ok(shaped.includes('31'), shaped);
  assert.ok(/[\uFE80-\uFEFF]/.test(shaped), shaped);
});
