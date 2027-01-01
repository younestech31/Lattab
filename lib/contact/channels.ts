// Char codes for official contact phone digits (office main line)
const TEL_DIGITS_CODES = [50, 49, 51, 53, 54, 50, 50, 57, 54, 57, 56, 49];

// Char codes for after-hours support phone digits (0558 44 00 01)
const SUPPORT_TEL_DIGITS_CODES = [50, 49, 51, 53, 53, 56, 52, 52, 48, 48, 48, 49];

// Char codes for official contact email address
const EMAIL_CODES = [
  109, 97, 105, 116, 114, 101, 108, 97, 116, 116, 97, 98, 109, 111, 104, 97, 109, 101, 100, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109
];

export type ContactPhoneKind = 'office' | 'support';

export function officeTelDigits(): string {
  return String.fromCharCode(...TEL_DIGITS_CODES);
}

export function supportTelDigits(): string {
  return String.fromCharCode(...SUPPORT_TEL_DIGITS_CODES);
}

export function telDigitsByKind(kind: ContactPhoneKind = 'office'): string {
  return kind === 'support' ? supportTelDigits() : officeTelDigits();
}

function formatLocalDzPhone(digits: string): string {
  const local = digits.startsWith('213') ? `0${digits.slice(3)}` : digits;
  if (local.length === 10) {
    return `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
  }
  return local;
}

export function telDisplayByKind(kind: ContactPhoneKind = 'office'): string {
  return formatLocalDzPhone(telDigitsByKind(kind));
}

export function telMaskedByKind(kind: ContactPhoneKind = 'office'): string {
  const local = formatLocalDzPhone(telDigitsByKind(kind));
  return `${local.slice(0, 4)} •• •• ••`;
}

export function officeEmail(): string {
  return String.fromCharCode(...EMAIL_CODES);
}

/**
 * Shared bilingual tag for the after-hours support line.
 */
export function supportPhoneTag(lang: 'ar' | 'fr' = 'ar'): string {
  return lang === 'fr' ? 'Assistance hors heures de travail' : 'الدعم خارج أوقات العمل';
}

/**
 * Shared Schema.org ContactPoint entries for the Notary entity (main + after-hours support).
 */
export function buildNotaryContactPoints(lang: 'ar' | 'fr' = 'ar'): Record<string, unknown>[] {
  const isAr = lang === 'ar';
  const supportLabel = supportPhoneTag(lang);
  return [
    {
      '@type': 'ContactPoint',
      telephone: `+${officeTelDigits()}`,
      contactType: 'customer service',
      description: isAr ? 'الخط الرئيسي للديوان' : "Ligne principale de l'office",
      availableLanguage: ['ar', 'fr'],
      areaServed: 'DZ',
      hoursAvailable: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '08:30',
          closes: '12:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '13:30',
          closes: '16:00',
        },
      ],
    },
    {
      '@type': 'ContactPoint',
      telephone: `+${supportTelDigits()}`,
      contactType: supportLabel,
      description: supportLabel,
      availableLanguage: ['ar', 'fr'],
      areaServed: 'DZ',
    },
  ];
}

/**
 * Builds a direct WhatsApp URL that opens an empty chat with no pre-filled text.
 */
export function buildDirectWaUrl(kind: ContactPhoneKind = 'support'): string {
  const digits = telDigitsByKind(kind);
  const url = `https://wa.me/${digits}`;
  if (!/^https:\/\/wa\.me\/\d+$/.test(url)) {
    throw new Error('Invalid direct WhatsApp URL generated');
  }
  return url;
}

/**
 * Builds a sanitized WhatsApp inquiry URL. User-entered details are included
 * only in the message prepared on the visitor's device; they are not stored here.
 */
export interface InquiryMessageDetails {
  name?: string;
  phone?: string;
  company?: string;
  message?: string;
}

function sanitizeMessageField(value: string | undefined, maxLength: number): string {
  return (value || '')
    .replace(/[<>]/g, '')
    // Control chars (incl. newlines/tabs) become spaces — deleting them
    // would glue adjacent words together ("line1\nline2" -> "line1line2").
    .replace(/[\x00-\x1F\x7F-\x9F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function buildInquiryWaUrl(
  lang: 'ar' | 'fr' = 'ar',
  service: string = '',
  details: InquiryMessageDetails = {},
  kind: ContactPhoneKind = 'office',
): string {
  const sanitizedService = sanitizeMessageField(service, 100);
  const name = sanitizeMessageField(details.name, 100);
  const phone = sanitizeMessageField(details.phone, 25);
  const company = sanitizeMessageField(details.company, 100);
  const extraMessage = sanitizeMessageField(details.message, 700);
  const digits = telDigitsByKind(kind);

  const lines = lang === 'fr'
    ? [
        kind === 'support'
          ? 'Bonjour, je contacte le support (Assistance hors heures de travail).'
          : 'Bonjour, je souhaite effectuer une demande de renseignement administratif.',
        'Service concerné : ' + (sanitizedService || 'Non précisé'),
        'Nom : ' + (name || 'Non précisé'),
        'Téléphone : ' + (phone || 'Non précisé'),
        ...(company ? ['Société / institution : ' + company] : []),
        ...(extraMessage ? ['Précisions : ' + extraMessage] : []),
        'Office notarial, Akid Lotfi, Oran.',
      ]
    : [
        kind === 'support'
          ? 'السلام عليكم، أتواصل عبر رقم الدعم خارج أوقات العمل.'
          : 'السلام عليكم، أود تقديم استفسار إداري.',
        'نوع الخدمة: ' + (sanitizedService || 'غير محدد'),
        'الاسم: ' + (name || 'غير محدد'),
        'رقم الهاتف: ' + (phone || 'غير محدد'),
        ...(company ? ['المؤسسة: ' + company] : []),
        ...(extraMessage ? ['تفاصيل إضافية: ' + extraMessage] : []),
        'المكتب: ديوان التوثيق، العقيد لطفي، وهران.',
      ];

  const message = lines.join('\n');
  const url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
  if (!url.startsWith('https://wa.me/' + digits + '?text=')) {
    throw new Error('Invalid WhatsApp URL generated');
  }
  return url;
}
