import { Metadata } from 'next';
import AboutView from '@/components/AboutView';
import { OFFICE_INFO } from '@/lib/config';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';

export const revalidate = 86400; // 24h ISR

export async function generateMetadata(): Promise<Metadata> {
  const desc = 'دليل إعلامي وتوعوي شامل حول الإجراءات والوثائق القانونية المطلوبة لإتمام المعاملات الرسمية في الجزائر.';

  return buildLocaleMetadata({
    lang: 'ar',
    arPath: '/a-propos',
    frPath: '/fr/a-propos',
    title: `عن المكتب — ${OFFICE_INFO.officeNameShort.ar} | موثق وهران ${OFFICE_INFO.tribunal.ar}`,
    description: desc,
    siteName: 'ديوان التوثيق ببلدية وهران',
    alternateLocale: 'fr_DZ',
    imageAlt: 'ديوان التوثيق ببلدية وهران',
  });
}

export default function AboutPage() {
  return <AboutView lang="ar" />;
}
