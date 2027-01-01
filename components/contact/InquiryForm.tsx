/**
 * @file InquiryForm.tsx
 * @client Uses form state, refs, validation, and browser window opening for WhatsApp direct channel.
 */
'use client';
import { useState, useRef, useEffect } from 'react';
import { User, Phone, FileText, CheckCircle } from 'lucide-react';
import { InquiryFormData, cleanText } from './types';
import { useLang } from '@/lib/i18n';
import { translations } from '@/lib/i18n/translations';
import { AdministrativeInquirySchema } from '@/lib/contact/inquirySchema';
import { buildInquiryWaUrl } from '@/lib/contact/channels';
import { formatPhoneNumberInput, normalizePhoneInput } from '@/lib/contact/phone';

export default function InquiryForm({ services }: { services: readonly string[] }) {
  const { lang } = useLang();
  const t_form = translations[lang].contact.form;
  const isAr = lang === 'ar';

  const [inquiryData, setInquiryData] = useState<InquiryFormData>({
    name: '', phone: '', service: '', message: '',
  });
  const [isInquirySubmitted, setIsInquirySubmitted] = useState(false);
  const [inquiryAgreed, setInquiryAgreed] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const retryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isInquirySubmitted) retryButtonRef.current?.focus();
  }, [isInquirySubmitted]);

  const formatPhoneNumber = formatPhoneNumberInput;

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);

    if (!inquiryAgreed) {
      setInquiryError(t_form.agree_error);
      return;
    }

    const cleanedName = cleanText(inquiryData.name);
    // Same normalization as the server (Arabic-Indic digits, dashes,
    // parens, 00213…) — previously only spaces/`+` were stripped, so
    // valid numbers typed on an Arabic keyboard were rejected here.
    const cleanedPhone = normalizePhoneInput(cleanText(inquiryData.phone));
    const cleanedService = cleanText(inquiryData.service);
    const cleanedMessage = cleanText(inquiryData.message);

    const parseResult = AdministrativeInquirySchema.safeParse({
      name: cleanedName,
      phone: cleanedPhone,
      service: cleanedService,
      message: cleanedMessage || undefined,
      companyWebsite: '',
    });

    if (!parseResult.success) {
      const firstError = Object.values(parseResult.error.flatten().fieldErrors)[0]?.[0];
      setInquiryError(firstError || (lang === 'fr' ? 'Données invalides' : 'يرجى التحقق من صحة البيانات المدخلة'));
      return;
    }

    const waUrl = buildInquiryWaUrl(lang, cleanedService, { name: cleanedName, phone: cleanedPhone, message: cleanedMessage });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setIsInquirySubmitted(true);
  };

  const handleRetryOpen = () => {
    const cleanedService = cleanText(inquiryData.service);
    const waUrl = buildInquiryWaUrl(lang, cleanedService, { name: cleanText(inquiryData.name), phone: normalizePhoneInput(cleanText(inquiryData.phone)), message: cleanText(inquiryData.message) });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  if (isInquirySubmitted) {
    return (
      <div className="text-center py-12" role="status" aria-live="polite">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-emerald-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">{t_form.success_inquiry_title}</h3>
        <p className="text-gray-600 mb-6 max-w-lg mx-auto">
          {t_form.success_appointment_desc}
          <span className="block mt-2 text-sm">{lang === 'fr' ? 'Le bureau n’a pas encore reçu votre demande : vous devez envoyer le message dans WhatsApp.' : 'لم يتلق المكتب طلبك بعد؛ يجب إرسال الرسالة عبر واتساب لإتمام الإرسال.'}</span>
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            ref={retryButtonRef}
            onClick={handleRetryOpen}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 touch-manipulation"
          >
            {t_form.retry_whatsapp}
          </button>
          <button
            onClick={() => {
              setIsInquirySubmitted(false);
              setInquiryData({ name: '', phone: '', service: '', message: '' });
              setInquiryAgreed(false);
            }}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-xl transition-colors text-sm touch-manipulation"
          >
            {t_form.new_inquiry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleInquirySubmit} className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="inq-name" className="block text-sm font-medium text-gray-700 mb-2">
            <User className={`inline w-4 h-4 ${isAr ? 'ms-2' : 'me-2'}`} />
            {t_form.name}
          </label>
          <input
            id="inq-name"
            type="text"
            required
            maxLength={100}
            value={inquiryData.name}
            onChange={(e) => setInquiryData({ ...inquiryData, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
            placeholder={t_form.name_placeholder}
          />
        </div>
        <div>
          <label htmlFor="inq-phone" className="block text-sm font-medium text-gray-700 mb-2">
            <Phone className={`inline w-4 h-4 ${isAr ? 'ms-2' : 'me-2'}`} />
            {t_form.phone}
          </label>
          <input
            id="inq-phone"
            type="tel"
            required
            pattern="^\+?[0-9\u0660-\u0669\u06F0-\u06F9\s\-\(\)]{8,}$"
            title={t_form.phone_error}
            value={inquiryData.phone}
            onChange={(e) => setInquiryData({ ...inquiryData, phone: formatPhoneNumber(e.target.value) })}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
            placeholder={t_form.phone_placeholder}
            dir="ltr"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-1 gap-6">
        <div>
          <label htmlFor="inq-service" className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className={`inline w-4 h-4 ${isAr ? 'ms-2' : 'me-2'}`} />
            {t_form.service}
          </label>
          <select
            id="inq-service"
            required
            value={inquiryData.service}
            onChange={(e) => setInquiryData({ ...inquiryData, service: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all bg-white"
          >
            <option value="">{t_form.service_select}</option>
            {services.map((service, index) => (
              <option key={index} value={service}>{service}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="inq-message" className="block text-sm font-medium text-gray-700 mb-2">
          {lang === 'ar' ? 'موضوع الاستفسار الإداري *' : 'Objet de la demande administrative *'}
        </label>
        <textarea
          id="inq-message"
          required
          rows={4}
          maxLength={1000}
          value={inquiryData.message}
          onChange={(e) => setInquiryData({ ...inquiryData, message: e.target.value })}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all resize-none"
          placeholder={lang === 'ar' ? 'اكتب تفاصيل استفسارك الإداري حول المعاملة أو الوثائق المطلوبة...' : 'Précisez votre demande d\'information administrative...'}
        />
        <div className={`flex ${isAr ? 'justify-end' : 'justify-start'} mt-1`}>
          <span className="text-xs text-gray-400">{inquiryData.message.length} / 1000</span>
        </div>
      </div>

      <div className="flex items-start gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100">
        <div className="flex items-center h-5">
          <input
            id="terms-inquiry"
            name="terms-inquiry"
            type="checkbox"
            required
            checked={inquiryAgreed}
            onChange={(e) => setInquiryAgreed(e.target.checked)}
            className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
          />
        </div>
        <div className="text-sm text-start">
          <label htmlFor="terms-inquiry" className="font-medium text-gray-700 cursor-pointer">
            {t_form.terms.split(' ').map((word, i) => {
              if (['الشروط', 'والأحكام', 'وسياسة', 'الخصوصية', 'conditions', "d'utilisation", 'politique', 'confidentialité'].some(w => word.includes(w))) {
                return (
                  <span key={i} className="text-emerald-600 hover:underline font-bold">{word} </span>
                );
              }
              return word + ' ';
            })}
          </label>
          <a href={lang === 'fr' ? "/fr/terms-privacy" : "/terms-privacy"} target="_blank" rel="noopener noreferrer" className="sr-only">Terms and Privacy</a>
        </div>
      </div>

      {inquiryError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm" role="alert">{inquiryError}</div>
      )}

      <button
        type="submit"
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2 touch-manipulation"
      >
        {t_form.submit_inquiry}
      </button>
    </form>
  );
}
