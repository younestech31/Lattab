import { t, Language } from '@/lib/i18n/translations';
import FAQAccordion from './FAQAccordion';
import PhoneLink from './ui/PhoneLink';
import ObfuscatedContact from './ui/ObfuscatedContact';
import AfterHoursPhone from './ui/AfterHoursPhone';

interface FAQProps {
  lang: Language;
}

export default function FAQ({ lang }: FAQProps) {
  return (
    <section id="faq" className="scroll-mt-20 md:scroll-mt-24 py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Side - Info */}
          <div className="lg:col-span-1">
            <span className="inline-block bg-emerald-100 text-emerald-600 px-4 py-2 rounded-full text-sm font-medium mb-4">
              {t(lang, 'faq', 'badge')}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              {t(lang, 'faq', 'title')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t(lang, 'faq', 'description')}
            </p>

            {/* Contact Card */}
            <div className="bg-emerald-900 rounded-2xl p-6 text-white shadow-sm">
              <h3 className="font-bold text-xl mb-4">{t(lang, 'faq', 'contact_title')}</h3>
              <p className="text-emerald-100 mb-6 text-sm">
                {t(lang, 'faq', 'contact_description')}
              </p>
              <div className="space-y-3">
                <PhoneLink
                  type="office"
                  lang={lang}
                  className="flex items-center gap-3 bg-white/10 rounded-lg px-4 py-3 hover:bg-white/20 transition-colors w-full text-white min-h-[44px]"
                  icon={
                    <svg className="w-5 h-5 flex-shrink-0 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  }
                />
                <div className="bg-white/10 rounded-lg px-4 py-3">
                  <AfterHoursPhone lang={lang} variant="dark" />
                </div>
                <ObfuscatedContact
                  type="email"
                  lang={lang}
                  className="flex items-center gap-3 bg-white/10 rounded-lg px-4 py-3 hover:bg-white/20 transition-colors w-full text-white min-h-[44px]"
                  icon={
                    <svg className="w-5 h-5 flex-shrink-0 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  }
                />
              </div>
            </div>
          </div>

          {/* Right Side - FAQ List */}
          <FAQAccordion lang={lang} />
        </div>
      </div>
    </section>
  );
}
