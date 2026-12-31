'use client';

import React from 'react';
import ObfuscatedContact from './ObfuscatedContact';
import { supportPhoneTag } from '@/lib/contact/channels';

export interface AfterHoursPhoneProps {
  lang?: 'ar' | 'fr';
  variant?: 'light' | 'dark';
  compact?: boolean;
  iconOnlyWhatsApp?: boolean;
  className?: string;
}

export default function AfterHoursPhone({
  lang = 'ar',
  variant = 'light',
  className = '',
}: AfterHoursPhoneProps) {
  const isAr = lang === 'ar';
  const tag = `(${supportPhoneTag(lang)})`;
  const isDark = variant === 'dark';

  const tagClass = isDark
    ? 'text-emerald-200 text-xs'
    : 'text-gray-600 text-xs';

  const phoneClass = isDark
    ? 'text-white hover:text-emerald-200 font-medium transition-colors whitespace-nowrap'
    : 'text-emerald-700 hover:text-emerald-800 hover:underline font-medium transition-colors whitespace-nowrap';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      <ObfuscatedContact
        type="whatsapp"
        phoneKind="support"
        waDirect
        showPhoneText
        lang={lang}
        className={phoneClass}
      />
      <span className={tagClass}>{tag}</span>
    </div>
  );
}
