import React from 'react';
import Link from 'next/link';
import { Home, Building2, Users, Scale, Heart, Lock, ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { SERVICES_DATA } from '@/lib/data/servicesData';
import { SITE_URL, OFFICE_INFO } from '@/lib/config';
import WebPageSchema from '@/components/WebPageSchema';
import { SchemaScriptLoader } from '@/components/SchemaScriptLoader';
import PhoneLink from '@/components/ui/PhoneLink';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import AfterHoursPhone from '@/components/ui/AfterHoursPhone';

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  'vente-immobiliere': <Home className="w-7 h-7 text-emerald-600" />,
  'creation-societe': <Building2 className="w-7 h-7 text-emerald-600" />,
  'procuration': <Users className="w-7 h-7 text-emerald-600" />,
  'succession': <Scale className="w-7 h-7 text-emerald-600" />,
  'contrat-mariage': <Heart className="w-7 h-7 text-emerald-600" />,
  'hypotheque': <Lock className="w-7 h-7 text-emerald-600" />,
};

/**
 * Shared services-index view for both locales (previously duplicated
 * 216-line AR/FR pages). Locale copy lives in `copy` below.
 */
export default function ServicesIndexView({ lang }: { lang: 'ar' | 'fr' }) {
  const isAr = lang === 'ar';
  const prefix = isAr ? '' : '/fr';
  const serviceList = Object.values(SERVICES_DATA);

  const copy = isAr
    ? {
        schemaName: 'الخدمات التوثيقية بديوان التوثيق بوهران',
        schemaDescription: 'قائمة إرشادية بأبرز العقود والمعاملات التي تدخل ضمن الاختصاصات التوثيقية',
        pageName: 'دليل الخدمات التوثيقية — ديوان التوثيق وهران',
        pageDescription: 'دليل المعاملات والخدمات التوثيقية المعتمدة بديوان التوثيق بوهران طبقاً للتشريع الجزائري.',
        homeCrumb: 'الرئيسية',
        servicesCrumb: 'الخدمات التوثيقية',
        badge: 'الاختصاصات والمعاملات التوثيقية المعتمدة',
        eyebrow: 'الديوان العمومي للتوثيق — الأستاذ لعطب محمد',
        title: 'دليل الخدمات والمعاملات التوثيقية',
        description: 'يعرض هذا الدليل أبرز العقود والمعاملات التي تدخل ضمن الاختصاصات التوثيقية، مع بيان الوثائق والإجراءات العامة وفق القانون الجزائري.',
        listLabel: 'قائمة الخدمات التوثيقية',
        propertyBadge: 'عقاري / شهر عقاري',
        audienceLabel: 'المعنيون بالخدمة:',
        detailsLabel: 'تفاصيل والوثائق',
        detailsAria: (title: string) => `تفاصيل ${title}`,
        officeHeading: 'البيانات الرسمية وأوقات الاستقبال',
        nearTribunal: 'موثق لدى',
        seatAndHours: 'المقر: حي العقيد لطفي، وهران. أوقات الاستقبال:',
        contactLabel: 'معلومات الاتصال والاستفسار الإداري',
      }
    : {
        schemaName: 'Services notariaux de l’Office Notarial d’Oran',
        schemaDescription: 'Nomenclature des actes notariés et formalités légales en Algérie',
        pageName: 'Services Notariaux — Office Notarial à Oran',
        pageDescription: 'Guide officiel des actes et formalités notariées auprès de l’étude notariale à Oran selon la législation algérienne.',
        homeCrumb: 'Accueil',
        servicesCrumb: 'Services notariaux',
        badge: 'Actes et formalités notariés',
        eyebrow: 'Office Public Notarial — Me Lattab Mohamed',
        title: 'Guide des actes et formalités notariés',
        description: 'Ce guide présente les principaux actes relevant des attributions notariales, ainsi que les formalités et pièces généralement requises selon la législation algérienne applicable.',
        listLabel: 'Liste des prestations notariales',
        propertyBadge: 'Immobilier / Conservation',
        audienceLabel: 'Public concerné :',
        detailsLabel: 'Formalités & Pièces',
        detailsAria: (title: string) => `Détails de ${title}`,
        officeHeading: 'Informations officielles et réception',
        nearTribunal: 'notaire près le',
        seatAndHours: 'Siège : Quartier Akid Lotfi, Oran. Réception du public :',
        contactLabel: 'Coordonnées et renseignements administratifs',
      };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: copy.schemaName,
    description: copy.schemaDescription,
    itemListElement: serviceList.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: service[lang].title,
      url: `${SITE_URL}${prefix}/services/${service.slug}`,
      description: service[lang].subtitle,
    })),
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={isAr ? 'rtl' : 'ltr'} lang={lang}>
      <SchemaScriptLoader schemas={[itemListSchema]} />
      <WebPageSchema
        url={`${SITE_URL}${prefix}/services`}
        name={copy.pageName}
        description={copy.pageDescription}
        breadcrumbs={[
          { name: copy.homeCrumb, item: isAr ? SITE_URL : `${SITE_URL}/fr` },
          { name: copy.servicesCrumb, item: `${SITE_URL}${prefix}/services` },
        ]}
      />

      <UnifiedPageHeader
        lang={lang}
        badgeText={copy.badge}
        badgeIcon={<Scale className="w-4 h-4" />}
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        breadcrumbs={[
          { name: copy.homeCrumb, href: prefix || '/' },
          { name: copy.servicesCrumb },
        ]}
      />

      <main className="flex-grow py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <section aria-label={copy.listLabel} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {serviceList.map((service) => {
              const details = service[lang];
              const detailsUrl = `${prefix}/services/${service.slug}`;

              return (
                <article
                  key={service.slug}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md border border-gray-100 flex flex-col justify-between transition-all duration-200 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center transition-colors shrink-0">
                        {SERVICE_ICONS[service.slug] || <FileText className="w-7 h-7 text-emerald-600" />}
                      </div>
                      {service.isPropertyRelated && (
                        <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-200">
                          {copy.propertyBadge}
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-emerald-600 transition-colors">
                      <Link href={detailsUrl} className="hover:underline">
                        {details.title}
                      </Link>
                    </h2>

                    <p className="text-gray-600 text-sm leading-relaxed mb-4">{details.subtitle}</p>

                    {details.targetAudience && details.targetAudience.length > 0 && (
                      <div className="mb-4 text-xs text-gray-500 bg-gray-50 rounded-lg p-2.5 border border-gray-100">
                        <span className="font-semibold text-gray-700 block mb-1">{copy.audienceLabel}</span>
                        <p className="line-clamp-2">{details.targetAudience[0]}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2 mt-4">
                    <Link
                      href={detailsUrl}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
                      aria-label={copy.detailsAria(details.title)}
                    >
                      <span>{copy.detailsLabel}</span>
                      {isAr ? (
                        <ArrowLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-gray-800">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-start">
                <h2 className="text-xl font-bold text-gray-800">{copy.officeHeading}</h2>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {OFFICE_INFO.officialDesignation[lang]} — {OFFICE_INFO.notaryName[lang]}, {copy.nearTribunal}{' '}
                  {OFFICE_INFO.tribunal[lang]}. {copy.seatAndHours} {OFFICE_INFO.hours[lang]}.
                </p>
              </div>
              <div className="flex flex-col items-center md:items-end gap-2.5 shrink-0">
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href={`${prefix}/contact`}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl font-bold transition text-sm flex items-center gap-2 shadow-sm"
                  >
                    {copy.contactLabel}
                  </Link>
                  <PhoneLink
                    type="office"
                    lang={lang}
                    className="bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 px-5 py-2.5 rounded-xl font-medium transition text-sm flex items-center gap-2"
                    icon={
                      <svg className="w-4 h-4 flex-shrink-0 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    }
                  />
                </div>
                <AfterHoursPhone lang={lang} variant="light" compact />
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
