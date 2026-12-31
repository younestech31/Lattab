'use client';

import React, { useState } from 'react';
import {
  ContactPhoneKind,
  telDigitsByKind,
  telDisplayByKind,
  telMaskedByKind,
  supportPhoneTag,
  officeEmail,
  buildInquiryWaUrl,
  buildDirectWaUrl,
} from '@/lib/contact/channels';

export interface ObfuscatedContactProps {
  type: 'phone' | 'email' | 'whatsapp';
  phoneKind?: ContactPhoneKind;
  waDirect?: boolean;
  showPhoneText?: boolean;
  lang?: 'ar' | 'fr';
  service?: string;
  className?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export default function ObfuscatedContact({
  type,
  phoneKind = 'office',
  waDirect = false,
  showPhoneText = false,
  lang = 'ar',
  service = '',
  className = '',
  ariaLabel,
  icon,
  children,
}: ObfuscatedContactProps) {
  const [revealed, setRevealed] = useState(false);

  const handleReveal = () => {
    if (!revealed) {
      setRevealed(true);
    }
  };

  const displayPhone = telDisplayByKind(phoneKind);
  const maskedPhone = telMaskedByKind(phoneKind);
  const isSupport = phoneKind === 'support';

  const defaultLabel = type === 'phone'
    ? `${
        ariaLabel ||
        (isSupport
          ? lang === 'fr'
            ? `Appeler : ${supportPhoneTag('fr')}`
            : `الاتصال برقم ${supportPhoneTag('ar')}`
          : lang === 'fr'
            ? "Appeler l'office notarial"
            : 'الاتصال بأمانة ديوان التوثيق')
      } : ${displayPhone}`
    : ariaLabel || (
        type === 'email'
          ? (lang === 'fr' ? "Envoyer un courriel à l'office notarial" : 'إرسال بريد إلكتروني للديوان')
          : isSupport
            ? lang === 'fr'
              ? `Contacter via WhatsApp — ${supportPhoneTag('fr')} : ${displayPhone}`
              : `التواصل عبر واتساب — ${supportPhoneTag('ar')} : ${displayPhone}`
            : (lang === 'fr' ? 'Demande de renseignement administratif via WhatsApp' : 'استفسار إداري عبر واتساب')
      );

  const href = type === 'phone'
    ? `tel:+${telDigitsByKind(phoneKind)}`
    : type === 'email'
    ? `mailto:${officeEmail()}`
    : waDirect
    ? buildDirectWaUrl(phoneKind)
    : buildInquiryWaUrl(lang, service, {}, phoneKind);

  return (
    <a
      href={href}
      target={type === 'whatsapp' ? '_blank' : undefined}
      rel={type === 'whatsapp' ? 'noopener noreferrer' : undefined}
      onPointerDown={handleReveal}
      onMouseEnter={handleReveal}
      onFocus={handleReveal}
      className={`inline-flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 rounded-lg transition-colors ${className}`}
      aria-label={defaultLabel}
    >
      {icon}
      {children != null && children !== false ? (
        children
      ) : type === 'phone' || (type === 'whatsapp' && showPhoneText) ? (
        <span
          dir="ltr"
          style={{ unicodeBidi: 'isolate' }}
          className="whitespace-nowrap"
        >
          {revealed ? displayPhone : maskedPhone}
        </span>
      ) : type === 'email' ? (
        <span
          dir="ltr"
          style={{ unicodeBidi: 'isolate' }}
          className="whitespace-nowrap"
        >
          {revealed ? officeEmail() : 'm••••@gmail.com'}
        </span>
      ) : null}
    </a>
  );
}
