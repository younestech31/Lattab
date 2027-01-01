import { Metadata } from 'next';
import { Suspense } from 'react';
import { BookOpen } from 'lucide-react';
import WebPageSchema from '@/components/WebPageSchema';
import { BlogResults, BlogSearchBox } from '@/components/blog/BlogClientSearch';
import BlogResultsFallback from '@/components/blog/BlogResultsFallback';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import { JsonLdScript } from '@/components/schema';
import { SITE_URL } from '@/lib/config';
import { blogPosts } from '@/lib/data/blog';
import { assertDescriptionLength } from '@/lib/utils/metaValidation';

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const desc = 'مقالات إرشادية حول التشريع العقاري والإجراءات التوثيقية وتأسيس الشركات في الجزائر، مع إحالات إلى المصادر الرسمية.';
  assertDescriptionLength(desc, 'blog page main');

  return {
    title: { absolute: 'المدونة القانونية والعقارية — موثق وهران' },
    description: desc,
    alternates: {
      canonical: `${SITE_URL}/blog`,
      languages: {
        'ar-DZ': `${SITE_URL}/blog`,
        'fr-DZ': `${SITE_URL}/fr/blog`,
        'x-default': `${SITE_URL}/blog`,
      },
    },
    openGraph: {
      title: 'المدونة القانونية والعقارية — موثق وهران',
      description: desc,
      url: `${SITE_URL}/blog`,
      siteName: 'ديوان التوثيق ببلدية وهران',
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: 'المدونة القانونية والعقارية — موثق وهران',
        },
      ],
      locale: 'ar_DZ',
      alternateLocale: ['fr_DZ'],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'المدونة القانونية والعقارية — موثق وهران',
      description: desc,
      images: [`${SITE_URL}/og-image.jpg`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const itemListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "المدونة القانونية والعقارية — موثق وهران",
  "description": "قائمة مقالات قانونية وعقارية من ديوان التوثيق - وهران، موثق معتمد بوهران",
  "url": SITE_URL + "/blog",
  "numberOfItems": blogPosts.length,
  "itemListElement": blogPosts.map((post, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "item": {
      "@type": "BlogPosting",
      "url": SITE_URL + "/blog/" + post.slug,
      "name": post.title,
      "headline": post.title
    }
  }))
};

export default function BlogList() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLdScript schema={itemListSchema} />
      <WebPageSchema
        url={`${SITE_URL}/blog`}
        name="المدونة القانونية والعقارية | ديوان التوثيق ببلدية وهران - موثق"
        description="مقالات قانونية حول العقارات والتوثيق وتأسيس الشركات في الجزائر، مع شرح الإجراءات والإحالة إلى النصوص والمراجع الرسمية، بما فيها مرجع العقار 2025–2026."
        breadcrumbs={[
          { name: "الرئيسية", item: `${SITE_URL}/` },
          { name: "المدونة", item: `${SITE_URL}/blog` }
        ]}
      />

      <UnifiedPageHeader
        lang="ar"
        badgeText="المدونة القانونية والعقارية"
        badgeIcon={<BookOpen className="w-4 h-4" />}
        eyebrow="الديوان العمومي للتوثيق"
        title="المدونة القانونية والعقارية — موثق وهران"
        description="دليلك الشامل للقوانين العقارية، الإجراءات التوثيقية، وأدلة تأسيس الشركات في الجزائر وفق أحدث النصوص التنظيمية."
        breadcrumbs={[
          { name: 'الرئيسية', href: '/' },
          { name: 'المدونة' },
        ]}
      >
        <Suspense fallback={null}>
          <BlogSearchBox />
        </Suspense>
      </UnifiedPageHeader>

      <Suspense fallback={<BlogResultsFallback posts={blogPosts} lang="ar" />}>
        <BlogResults posts={blogPosts} lang="ar" />
      </Suspense>
    </div>
  );
}
