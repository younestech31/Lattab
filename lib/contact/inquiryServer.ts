import { AdministrativeInquirySchema } from './inquirySchema';
import { normalizeDigits } from '@/lib/forms/normalizeDigits';
import { RateLimiter } from './rateLimit';

export type InquiryState = {
  success: boolean;
  errors: Record<string, string[]>;
  message?: string;
};

export interface RawInquiryInput {
  name: string;
  phone: string;
  service: string;
  message?: string;
  company?: string;
  /** Honeypot field — must be empty for real submissions. */
  companyWebsite: string;
}

export interface ProcessInquiryDeps {
  rateLimiter?: RateLimiter;
  /** When set, the validated inquiry is POSTed here. Delivery failure is an error, never a silent success. */
  webhookUrl?: string | null;
  fetchFn?: typeof fetch;
  now?: number;
}

/** Shared default limiter: 5 accepted inquiries per IP per 10 minutes (per instance). */
export const inquiryRateLimiter = new RateLimiter({ windowMs: 10 * 60 * 1000, max: 5 });

const GENERIC_FORM_ERROR = 'حدث خطأ أثناء معالجة الطلب.';

/**
 * Normalize a user-typed phone number to the digits-only international-ish
 * form the schema expects: Arabic-Indic digits → Latin, spaces/dashes/
 * parentheses → removed, leading `+` → dropped, `00213` → `213`.
 * The client form allows `-`/`()` characters, so the server must accept
 * the same shapes it advertises.
 */
export function normalizePhoneInput(raw: string): string {
  let digits = normalizeDigits(raw).replace(/[\s\-().]/g, '').replace(/^\+/, '');
  if (digits.startsWith('00213')) digits = `213${digits.slice(5)}`;
  return digits;
}

/**
 * Validate + deliver one administrative inquiry.
 *
 * Delivery semantics: if `NOTIFY_WEBHOOK_URL` is configured, success is
 * only reported after the webhook accepts the payload. If it is not
 * configured, the inquiry is validated-only and the caller (the contact
 * form) hands the user off to WhatsApp — that behaviour is explicit here
 * rather than accidental. Quota is consumed only for accepted submissions,
 * and honeypot hits never consume quota.
 */
export async function processInquiry(
  raw: RawInquiryInput,
  clientIp: string,
  deps: ProcessInquiryDeps = {},
): Promise<InquiryState> {
  const rateLimiter = deps.rateLimiter ?? inquiryRateLimiter;
  const now = deps.now ?? Date.now();

  // Fast-path honeypot: silently drop bot submissions, no quota consumed.
  if (raw.companyWebsite.trim() !== '') {
    return { success: false, errors: {} };
  }

  const rateCheck = rateLimiter.peek(clientIp, now);
  if (!rateCheck.allowed) {
    const retryMsg = rateCheck.retryAfterSeconds
      ? `الرجاء المحاولة بعد ${rateCheck.retryAfterSeconds} ثانية.`
      : 'تم تجاوز الحد الأقصى للطلبات. الرجاء المحاولة لاحقاً.';
    return { success: false, errors: { _form: [retryMsg] }, message: retryMsg };
  }

  const parseResult = AdministrativeInquirySchema.safeParse({
    name: raw.name,
    phone: normalizePhoneInput(raw.phone),
    service: raw.service,
    message: raw.message?.trim() ? raw.message : undefined,
    company: raw.company?.trim() ? raw.company : undefined,
    companyWebsite: '',
  });

  if (!parseResult.success) {
    const errors: Record<string, string[]> = {};
    for (const [key, messages] of Object.entries(parseResult.error.flatten().fieldErrors)) {
      if (messages && messages.length > 0) errors[key] = messages;
    }
    return { success: false, errors };
  }

  const webhookUrl = deps.webhookUrl ?? process.env.NOTIFY_WEBHOOK_URL;
  if (webhookUrl) {
    const fetchFn = deps.fetchFn ?? fetch;
    try {
      const res = await fetchFn(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: parseResult.data.name,
          phone: parseResult.data.phone,
          service: parseResult.data.service,
          message: parseResult.data.message ?? '',
          company: parseResult.data.company ?? '',
          submittedAt: new Date(now).toISOString(),
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
    } catch {
      return { success: false, errors: { _form: [GENERIC_FORM_ERROR] }, message: GENERIC_FORM_ERROR };
    }
  }

  rateLimiter.record(clientIp, now);
  return { success: true, errors: {} };
}
