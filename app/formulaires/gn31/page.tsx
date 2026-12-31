import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN31FormFiller from '@/components/forms/gn31/GN31FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'ar',
  arPath: '/formulaires/gn31',
  frPath: '/fr/formulaires/gn31',
  title: 'استمارة ج رقم 31 — تصريح الرسم العقاري (PDF رسمي)',
  description: 'تعبئة وطباعة استمارة سلسلة ج رقم 31 الرسمية للتصريح بالرسم العقاري على الملكيات المبنية وغير المبنية وفق المادتين 261-ص و261-ق من قانون الضرائب المباشرة الجزائري.',
  ogTitle: 'استمارة ج رقم 31 — تصريح الرسم العقاري | ديوان التوثيق وهران',
  ogDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع لدى مصلحة الضرائب.',
  twitterDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي الصادر عن المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع لدى مصلحة الضرائب.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'استمارة ج رقم 31 — تصريح الرسم العقاري',
});

export default function GN31Page() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'ar',
    slug: 'gn31',
    name: 'استمارة ج رقم 31 — تصريح الرسم العقاري',
    description: 'أداة تعبئة استمارة سلسلة ج رقم 31 الرسمية للتصريح بالرسم العقاري على الملكيات المبنية وغير المبنية وتوليد ملف PDF مطابق تماماً للنموذج الإداري المعتمد.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="ar"
        eyebrow="المديرية العامة للضرائب — سلسلة ج رقم 31"
        badgeText="إيداع سنوي / تغيير"
        title="تصريح الرسم العقاري على الملكيات المبنية وغير المبنية"
        description="استمارة رسمية مخصصة للاكتتاب والتصريح بالرسم العقاري طبقاً للمادتين 261-ص و261-ق من قانون الضرائب المباشرة والرسوم المماثلة، مع توليد نسخة PDF رسمية مطابقة."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'الاستمارات الرسمية', href: '/formulaires' },
          { name: 'استمارة ج 31' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              جاري تجهيز استمارة ج رقم 31...
            </div>
          }
        >
          <GN31FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
