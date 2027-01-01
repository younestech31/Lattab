import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN17FormFiller from '@/components/forms/gn17/GN17FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'ar',
  arPath: '/formulaires/gn17',
  frPath: '/fr/formulaires/gn17',
  title: 'استمارة ج رقم 17 — التصريح بفائض القيمة العقارية (PDF رسمي)',
  description: 'تعبئة وطباعة استمارة سلسلة ج رقم 17 الرسمية للتصريح بفائض القيمة الناتج عن التنازل عن العقارات (الضريبة 15% وتخفيض المدة وسكن رئيسي) وفق المادة 80 مكرر من قانون الضرائب المباشرة الجزائري.',
  ogTitle: 'استمارة ج رقم 17 — التصريح بفائض القيمة العقارية | ديوان التوثيق وهران',
  ogDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع لدى القباضة.',
  twitterDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع لدى القباضة.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'استمارة ج رقم 17 — التصريح بفائض القيمة العقارية',
});

export default function GN17Page() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'ar',
    slug: 'gn17',
    name: 'استمارة ج رقم 17 — التصريح بفائض القيمة العقارية',
    description: 'أداة تعبئة استمارة سلسلة ج رقم 17 الرسمية لحساب وتصفية الضريبة على الدخل الإجمالي (IRG) بفائض القيمة العقارية وتوليد ملف PDF مطابق للنموذج الإداري.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="ar"
        eyebrow="المديرية العامة للضرائب — سلسلة ج رقم 17"
        badgeText="إلزامي خلال 30 يوماً"
        title="التصريح بفائض القيمة الناتج عن التنازل عن عقار"
        description="استمارة رسمية لتصفية الضريبة على الدخل الإجمالي (IRG/Plus-value) بنسبة 15% مع احتساب التخفيض الزمني وتخفيض السكن الرئيسي، وتحميل النسخة الرسمية المؤهلة للإيداع."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'الاستمارات الرسمية', href: '/formulaires' },
          { name: 'استمارة ج 17' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              جاري تجهيز استمارة ج رقم 17...
            </div>
          }
        >
          <GN17FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
