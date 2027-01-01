import { Metadata } from 'next';
import ContactPageView from '@/components/ContactPageView';
import { OFFICE_INFO } from '@/lib/config';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';

export const revalidate = 86400; // 24h ISR

export async function generateMetadata(): Promise<Metadata> {
  const title = `الاتصال والاستفسار الإداري — ديوان التوثيق وهران`;
  const desc = `بيانات الاتصال والاستفسار الإداري لدى ${OFFICE_INFO.officeNameShort.ar}، حي العقيد لطفي قرب ${OFFICE_INFO.tribunal.ar}. أوقات الاستقبال والموقع الجغرافي.`;

  return buildLocaleMetadata({
    lang: 'ar',
    arPath: '/contact',
    frPath: '/fr/contact',
    title,
    description: desc,
    siteName: 'ديوان التوثيق ببلدية وهران',
    alternateLocale: 'fr_DZ',
    imageAlt: 'ديوان التوثيق ببلدية وهران',
  });
}

export default function ContactPage() {
  return <ContactPageView lang="ar" />;
}
