import { Metadata } from 'next';
import { SITE_URL } from '@/lib/config';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import FormsIndex from '@/components/forms/FormsIndex';
import { JsonLdScript } from '@/components/schema';

export const revalidate = 86400;

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'ar',
  arPath: '/formulaires',
  frPath: '/fr/formulaires',
  title: 'استمارات ضريبية رسمية للتعبئة — ج 17 ج 31 ج 08 ج 51 | ديوان التوثيق وهران',
  description: 'تعبئة وطباعة استمارات المديرية العامة للضرائب: ج17 لفائض القيمة العقارية، ج31 للرسم العقاري، ج08 للتصريح بالوجود، وج51 لمداخيل الإيجار.',
  ogDescription: 'تعبئة وطباعة استمارات المديرية العامة للضرائب DGI: فائض القيمة ج17، الرسم العقاري ج31، التصريح بالوجود ج08، ومداخيل الإيجار ج51.',
  twitterDescription: 'تعبئة وطباعة الاستمارات الجبائية الرسمية للمديرية العامة للضرائب DGI: فائض القيمة ج 17، الرسم العقاري ج 31، تصريح بالوجود ج 08، وإيجار العقارات ج 51.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'استمارات ضريبية رسمية للتعبئة — ج 17 ج 31 ج 08 ج 51',
});

export default function FormulairesPage() {
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': 'الاستمارات والنماذج الضريبية الرسمية الجزائرية',
    'description': 'دليل الاستمارات الجبائية الرسمية المعتمدة من المديرية العامة للضرائب (DGI) للتعبئة المباشرة والطباعة.',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'سلسلة ج رقم 17 — التصريح بفائض القيمة العقارية',
        'url': `${SITE_URL}/formulaires/gn17`,
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'سلسلة ج رقم 31 — تصريح الرسم العقاري',
        'url': `${SITE_URL}/formulaires/gn31`,
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': 'سلسلة ج رقم 08 — تصريح بالوجود',
        'url': `${SITE_URL}/formulaires/gn8`,
      },
      {
        '@type': 'ListItem',
        'position': 4,
        'name': 'سلسلة ج رقم 51 — التصريح بمداخيل إيجار العقارات',
        'url': `${SITE_URL}/formulaires/gn51`,
      },
    ],
  };

  return (
    <div>
      <JsonLdScript schema={itemListSchema} />
      <UnifiedPageHeader
        lang="ar"
        eyebrow="خدمات إدارية وجبائية إرشادية"
        badgeText="قوالب رسمية معتمدة"
        title="دليل الاستمارات الرسمية"
        description="تعبئة استرشادية وطباعة استمارات DGI (ج17، ج31، ج08، ج51). يرجى مراجعة البيانات والمتطلبات الحالية لدى مصلحة الضرائب المختصة قبل الإيداع."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'الاستمارات الرسمية' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh]">
        <FormsIndex />
      </main>
    </div>
  );
}
