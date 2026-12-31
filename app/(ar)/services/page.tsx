import { Metadata } from 'next';
import ServicesIndexView from '@/components/ServicesIndexView';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { assertDescriptionLength } from '@/lib/utils/metaValidation';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const desc = 'دليل المعاملات والخدمات التوثيقية المعتمدة بديوان التوثيق بوهران: العقود العقارية، تأسيس الشركات، الوكالات، قسمة التركات والرهون طبقاً للقانون الجزائري.';
  assertDescriptionLength(desc, 'services-ar');

  return buildLocaleMetadata({
    lang: 'ar',
    arPath: '/services',
    frPath: '/fr/services',
    title: 'دليل الخدمات التوثيقية — ديوان التوثيق وهران',
    description: desc,
    siteName: 'ديوان التوثيق بوهران — الأستاذ لعطب محمد',
    alternateLocale: 'fr_DZ',
    imageAlt: 'دليل الخدمات التوثيقية ديوان التوثيق وهران',
    twitterImage: false,
  });
}

export default function ServicesPage() {
  return <ServicesIndexView lang="ar" />;
}
