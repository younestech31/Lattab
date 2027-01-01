import { normalizeDigits } from '@/lib/forms/normalizeDigits';

/**
 * Normalize a user-typed phone number to the digits-only international-ish
 * form the schema expects: Arabic-Indic digits → Latin, spaces/dashes/
 * parentheses → removed, leading `+` → dropped, `00213` → `213`.
 * Shared by the server (`lib/contact/inquiryServer.ts`) and the client
 * forms so both accept exactly the same shapes.
 */
export function normalizePhoneInput(raw: string): string {
  let digits = normalizeDigits(raw).replace(/[\s\-().]/g, '').replace(/^\+/, '');
  if (digits.startsWith('00213')) digits = `213${digits.slice(5)}`;
  return digits;
}

/**
 * Live-input formatter: converts Arabic-Indic digits to Latin as the user
 * types, then keeps only digits, spaces, `+`, `-`, `(` and `)`.
 * Without the `normalizeDigits` step, `\d` (ASCII-only) would silently
 * strip Arabic-Indic digits typed on an Arabic keyboard.
 */
export function formatPhoneNumberInput(value: string): string {
  return normalizeDigits(value).replace(/[^\d\s\+\-()]/g, '');
}
