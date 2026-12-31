import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN51FormFiller from '@/components/forms/gn51/GN51FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'ar',
  arPath: '/formulaires/gn51',
  frPath: '/fr/formulaires/gn51',
  title: 'استمارة ج رقم 51 — التصريح بمداخيل إيجار العقارات (PDF رسمي)',
  description: 'تعبئة وطباعة استمارة سلسلة ج رقم 51 الرسمية للتصريح بمداخيل إيجار العقارات المبنية وغير المبنية (IRG/Location: 7% سكني، 15% تجاري) وفق المادتين 42 و104 من قانون الضرائب المباشرة الجزائري.',
  ogTitle: 'استمارة ج رقم 51 — التصريح بمداخيل إيجار العقارات | ديوان التوثيق وهران',
  ogDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب DGI وتحميله بصيغة PDF معداً للإيداع لدى القباضة.',
  twitterDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع لدى القباضة.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'استمارة ج رقم 51 — التصريح بمداخيل إيجار العقارات',
});

export default function GN51Page() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'ar',
    slug: 'gn51',
    name: 'استمارة ج رقم 51 — التصريح بمداخيل إيجار العقارات',
    description: 'أداة تعبئة استمارة سلسلة ج رقم 51 الرسمية لحساب وتصفية الضريبة على الدخل الإجمالي (IRG) الناتجة عن إيجار العقارات وتوليد ملف PDF مطابق للنموذج الإداري.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="ar"
        eyebrow="المديرية العامة للضرائب — سلسلة ج رقم 51"
        badgeText="يُكتتب قبل 20 من الشهر الموالي"
        title="التصريح بمداخيل إيجار العقارات (ج رقم 51)"
        description="استمارة رسمية تقوم مقام حافظة إشعار بالدفع لحساب وتصفية الضريبة على الدخل الإجمالي (IRG/Location) للإيجارات السكنية والتجارية، وتحميل النسخة الرسمية المؤهلة للإيداع."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'الاستمارات الرسمية', href: '/formulaires' },
          { name: 'استمارة ج 51' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              جاري تجهيز استمارة ج رقم 51...
            </div>
          }
        >
          <GN51FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
