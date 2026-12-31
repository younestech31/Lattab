import assert from 'node:assert/strict';
import test from 'node:test';
import { AdministrativeInquirySchema } from '../lib/contact/inquirySchema';
import { normalizePhoneInput, processInquiry, type RawInquiryInput } from '../lib/contact/inquiryServer';
import { RateLimiter } from '../lib/contact/rateLimit';

// Delivery is opt-in via env; isolate tests from the ambient environment.
process.env.NOTIFY_WEBHOOK_URL = '';

function validInput(overrides: Partial<RawInquiryInput> = {}): RawInquiryInput {
  return {
    name: 'أمين بن عمر',
    phone: '0550 12-34-56',
    service: 'عقود البيع والشراء العقارية',
    message: 'استفسار عن وثائق البيع',
    companyWebsite: '',
    ...overrides,
  };
}

function freshLimiter(): RateLimiter {
  return new RateLimiter({ windowMs: 60_000, max: 5 });
}

test('normalizePhoneInput accepts the shapes the client form allows', () => {
  assert.equal(normalizePhoneInput('(0550) 12-34-56'), '0550123456');
  assert.equal(normalizePhoneInput('+213 550 12 34 56'), '213550123456');
  assert.equal(normalizePhoneInput('00213550123456'), '213550123456');
  assert.equal(normalizePhoneInput('٠٥٥٠١٢٣٤٥٦'), '0550123456');
});

test('valid inquiry passes, including dashed phone and 1000-char message', async () => {
  const ok = await processInquiry(validInput(), '1.2.3.4', { rateLimiter: freshLimiter() });
  assert.equal(ok.success, true, JSON.stringify(ok.errors));

  const longOk = await processInquiry(
    validInput({ message: 'x'.repeat(1000) }),
    '1.2.3.4',
    { rateLimiter: freshLimiter() },
  );
  assert.equal(longOk.success, true, JSON.stringify(longOk.errors));

  const tooLong = await processInquiry(
    validInput({ message: 'x'.repeat(1001) }),
    '1.2.3.4',
    { rateLimiter: freshLimiter() },
  );
  assert.equal(tooLong.success, false);
  assert.ok(tooLong.errors.message?.length);
});

test('validation errors are surfaced per field', async () => {
  const badPhone = await processInquiry(validInput({ phone: '055' }), '1.2.3.4', {
    rateLimiter: freshLimiter(),
  });
  assert.equal(badPhone.success, false);
  assert.ok(badPhone.errors.phone?.length);

  const badService = await processInquiry(validInput({ service: 'Nope' }), '1.2.3.4', {
    rateLimiter: freshLimiter(),
  });
  assert.equal(badService.success, false);
  assert.ok(badService.errors.service?.length);
});

test('honeypot submissions are silently dropped and consume no quota', async () => {
  const limiter = freshLimiter();
  const res = await processInquiry(validInput({ companyWebsite: 'http://spam.example' }), '9.9.9.9', {
    rateLimiter: limiter,
  });
  assert.deepEqual(res, { success: false, errors: {} });
  assert.equal(limiter.size, 0);
});

test('rate limiter blocks after quota and reports retry delay', async () => {
  const limiter = new RateLimiter({ windowMs: 60_000, max: 2 });
  const t0 = 1_000_000;
  assert.equal((await processInquiry(validInput(), '5.5.5.5', { rateLimiter: limiter, now: t0 })).success, true);
  assert.equal((await processInquiry(validInput(), '5.5.5.5', { rateLimiter: limiter, now: t0 + 1000 })).success, true);
  const blocked = await processInquiry(validInput(), '5.5.5.5', { rateLimiter: limiter, now: t0 + 2000 });
  assert.equal(blocked.success, false);
  assert.ok(blocked.errors._form?.[0].includes('58'), blocked.errors._form?.[0]);
});

test('webhook delivery: success only after acceptance, failure is an error and consumes no quota', async () => {
  const calls: Array<{ url: string; body: string }> = [];
  const okFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: String(init?.body ?? '') });
    return new Response('ok', { status: 200 });
  }) as typeof fetch;

  const okRes = await processInquiry(validInput({ company: 'SARL X' }), '6.6.6.6', {
    rateLimiter: freshLimiter(),
    webhookUrl: 'https://hooks.example.test/inquiry',
    fetchFn: okFetch,
  });
  assert.equal(okRes.success, true, JSON.stringify(okRes.errors));
  assert.equal(calls.length, 1);
  const payload = JSON.parse(calls[0].body) as Record<string, string>;
  assert.equal(payload.phone, '0550123456');
  assert.equal(payload.company, 'SARL X');

  const failingFetch = (async () => new Response('boom', { status: 500 })) as unknown as typeof fetch;
  const limiter = freshLimiter();
  const failRes = await processInquiry(validInput(), '6.6.6.6', {
    rateLimiter: limiter,
    webhookUrl: 'https://hooks.example.test/inquiry',
    fetchFn: failingFetch,
  });
  assert.equal(failRes.success, false);
  assert.ok(failRes.errors._form?.length);
  assert.equal(limiter.size, 0);
});

test('RateLimiter: peek does not consume, map stays bounded', () => {
  const limiter = new RateLimiter({ windowMs: 1000, max: 2, maxEntries: 3 });
  for (let i = 0; i < 10; i++) assert.equal(limiter.peek('a', 0).allowed, true);
  limiter.record('a', 0);
  limiter.record('a', 0);
  assert.equal(limiter.peek('a', 0).allowed, false);
  assert.equal(limiter.peek('a', 1001).allowed, true); // window slid

  for (const key of ['b', 'c', 'd', 'e']) limiter.record(key, 2000);
  assert.ok(limiter.size <= 3, `size=${limiter.size}`);
});

test('schema accepts optional company and enforces its length', () => {
  const base = {
    name: 'أمين بن عمر',
    phone: '0550123456',
    service: 'عقود البيع والشراء العقارية',
    companyWebsite: '',
  };
  assert.equal(AdministrativeInquirySchema.safeParse({ ...base, company: 'SARL X' }).success, true);
  assert.equal(AdministrativeInquirySchema.safeParse(base).success, true);
  assert.equal(
    AdministrativeInquirySchema.safeParse({ ...base, company: 'x'.repeat(101) }).success,
    false,
  );
});
