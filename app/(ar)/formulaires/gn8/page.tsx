import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN8FormFiller from '@/components/forms/gn8/GN8FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'ar',
  arPath: '/formulaires/gn8',
  frPath: '/fr/formulaires/gn8',
  title: 'استمارة ج رقم 08 — تصريح بالوجود (PDF رسمي 2024)',
  description: 'تعبئة وطباعة استمارة سلسلة ج رقم 08 الرسمية للتصريح بالوجود لدى مصالح الضرائب خلال 30 يوماً من بداية النشاط وفق المادة 51 من قانون الرسوم على رقم الأعمال والمادة 183 من CIDTA.',
  ogTitle: 'استمارة ج رقم 08 — تصريح بالوجود | ديوان التوثيق وهران',
  ogDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي المعتمد من المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع مع قائمة الوثائق المرفقة.',
  twitterDescription: 'تعبئة إلكترونية فورية للنموذج الرسمي المعتمد من المديرية العامة للضرائب وتحميله بصيغة PDF معداً للإيداع مع قائمة الوثائق المرفقة.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'استمارة ج رقم 08 — تصريح بالوجود',
});

export default function GN8Page() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'ar',
    slug: 'gn8',
    name: 'استمارة ج رقم 08 — تصريح بالوجود',
    description: 'أداة تعبئة استمارة سلسلة ج رقم 08 الرسمية للتصريح بالوجود لدى مصلحة الضرائب وتوليد ملف PDF مطابق تماماً للنموذج الإداري لعام 2024.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="ar"
        eyebrow="المديرية العامة للضرائب — سلسلة ج رقم 08"
        badgeText="إلزامي خلال 30 يوماً"
        title="تصريح بالوجود لممارسة النشاط (سلسلة ج رقم 08)"
        description="استمارة رسمية إلزامية للتصريح ببدء ممارسة النشاط التجاري أو المهني لدى مصالح الضرائب التابع لها مقر النشاط وفقاً للمادة 51 من قانون CTCA والمادة 183 من CIDTA."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'الاستمارات الرسمية', href: '/formulaires' },
          { name: 'استمارة ج 08' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              جاري تجهيز استمارة ج رقم 08...
            </div>
          }
        >
          <GN8FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
