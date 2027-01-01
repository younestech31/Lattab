import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildDirectWaUrl,
  buildInquiryWaUrl,
  officeEmail,
  officeTelDigits,
  supportTelDigits,
  telDisplayByKind,
  telMaskedByKind,
} from '../lib/contact/channels';
import { formatPhoneNumberInput, normalizePhoneInput } from '../lib/contact/phone';

test('office/support digits and display formatting', () => {
  assert.match(officeTelDigits(), /^\d{12}$/);
  assert.match(supportTelDigits(), /^\d{12}$/);
  assert.notEqual(officeTelDigits(), supportTelDigits());
  // 213… international form renders as 0… local form, grouped 4-2-2-2.
  assert.match(telDisplayByKind('office'), /^0\d{3} \d{2} \d{2} \d{2}$/);
  assert.ok(telMaskedByKind('office').includes('••'));
  assert.equal(officeEmail(), 'maitrelattabmohamed@gmail.com');
});

test('buildDirectWaUrl produces a clean wa.me link', () => {
  assert.match(buildDirectWaUrl('office'), /^https:\/\/wa\.me\/\d+$/);
  assert.match(buildDirectWaUrl('support'), /^https:\/\/wa\.me\/\d+$/);
});

test('buildInquiryWaUrl sanitizes HTML/control chars and encodes the message', () => {
  const url = buildInquiryWaUrl('fr', 'Vente <script>', {
    name: 'A <b>B</b>',
    phone: '0550 12 34 56',
    message: 'line1\nline2',
  });
  assert.ok(url.startsWith('https://wa.me/'));
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(!text.includes('<script>'), text);
  assert.ok(!text.includes('<b>'), text);
  assert.ok(text.includes('0550 12 34 56'), text);
  assert.ok(text.includes('line1 line2'), text);
});

test('buildInquiryWaUrl truncates overlong fields', () => {
  const url = buildInquiryWaUrl('ar', 'x'.repeat(500), { name: 'y'.repeat(500) });
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(!text.includes('x'.repeat(200)), 'service must be capped at 100 chars');
});

test('normalizePhoneInput handles Arabic-Indic digits, dashes, parens, 00213', () => {
  assert.equal(normalizePhoneInput('(0550) 12-34-56'), '0550123456');
  assert.equal(normalizePhoneInput('+213 550 12 34 56'), '213550123456');
  assert.equal(normalizePhoneInput('00213550123456'), '213550123456');
  assert.equal(normalizePhoneInput('٠٥٥٠١٢٣٤٥٦'), '0550123456');
  assert.equal(normalizePhoneInput('۰۵۵۰۱۲۳۴۵۶'), '0550123456');
});

test('formatPhoneNumberInput converts Arabic-Indic digits instead of stripping them', () => {
  assert.equal(formatPhoneNumberInput('٠٥٥٠١٢٣٤٥٦'), '0550123456');
  assert.equal(formatPhoneNumberInput('+213 (550) 12-34'), '+213 (550) 12-34');
  assert.equal(formatPhoneNumberInput('abc0550xyz'), '0550');
});
