'use server';

import { headers } from 'next/headers';
import { processInquiry, type InquiryState } from '@/lib/contact/inquiryServer';

export type { InquiryState };
export type AppointmentState = InquiryState;

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

/**
 * Client IP identification.
 * Prefer `x-real-ip` (set by the hosting platform, not client-controllable
 * on Vercel). Fall back to the *last* `x-forwarded-for` entry — the first
 * entry is client-supplied and spoofable, which previously let callers
 * rotate identities to evade the rate limiter (or frame another IP).
 */
async function clientIp(): Promise<string> {
  const headerList = await headers();
  const realIp = headerList.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const forwardedFor = headerList.get('x-forwarded-for');
  const last = forwardedFor?.split(',').pop()?.trim();
  return last || '127.0.0.1';
}

export async function submitAdministrativeInquiry(
  _prevState: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  try {
    return await processInquiry(
      {
        name: formString(formData, 'name'),
        phone: formString(formData, 'phone'),
        service: formString(formData, 'service'),
        message: formString(formData, 'message') || formString(formData, 'notes') || undefined,
        company: formString(formData, 'company') || undefined,
        companyWebsite: formString(formData, 'companyWebsite') || formString(formData, 'honeypot'),
      },
      await clientIp(),
    );
  } catch {
    return {
      success: false,
      errors: { _form: ['حدث خطأ أثناء معالجة الطلب.'] },
      message: 'حدث خطأ أثناء معالجة الطلب.',
    };
  }
}

export const validateAppointment = submitAdministrativeInquiry;
