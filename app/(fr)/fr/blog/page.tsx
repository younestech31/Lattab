import { Metadata } from 'next';
import { Suspense } from 'react';
import { BookOpen } from 'lucide-react';
import WebPageSchema from '@/components/WebPageSchema';
import { BlogResults, BlogSearchBox } from '@/components/blog/BlogClientSearch';
import BlogResultsFallback from '@/components/blog/BlogResultsFallback';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import { JsonLdScript } from '@/components/schema';
import { SITE_URL } from '@/lib/config';
import { frBlogPosts } from '@/lib/data/blog';
import { assertDescriptionLength } from '@/lib/utils/metaValidation';

export const revalidate = 86400;

export function generateMetadata(): Metadata {
  const desc = 'Articles d’information sur le droit immobilier, les formalités notariales et la création de sociétés en Algérie, avec références officielles.';
  assertDescriptionLength(desc, 'French blog page main');

  return {
    title: { absolute: 'Blog Juridique et Immobilier — Notaire à Oran' },
    description: desc,
    alternates: {
      canonical: `${SITE_URL}/fr/blog`,
      languages: {
        'ar-DZ': `${SITE_URL}/blog`,
        'fr-DZ': `${SITE_URL}/fr/blog`,
        'x-default': `${SITE_URL}/blog`,
      },
    },
    openGraph: {
      title: 'Blog Juridique et Immobilier — Notaire à Oran',
      description: desc,
      url: `${SITE_URL}/fr/blog`,
      siteName: 'Office Notarial - Oran',
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: 'Blog Juridique — Office Notarial - Oran',
        },
      ],
      locale: 'fr_DZ',
      alternateLocale: ['ar_DZ'],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Blog Juridique et Immobilier — Notaire à Oran',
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
  "name": "Blog Juridique et Immobilier — Notaire à Oran",
  "description": "Liste d'articles juridiques et immobiliers de l'Office Notarial - Oran, notaire agréé à Oran",
  "url": SITE_URL + "/fr/blog",
  "numberOfItems": frBlogPosts.length,
  "itemListElement": frBlogPosts.map((post, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "item": {
      "@type": "BlogPosting",
      "url": SITE_URL + "/fr/blog/" + post.slug,
      "name": post.title,
      "headline": post.title
    }
  }))
};

export default function FrenchBlogList() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLdScript schema={itemListSchema} />
      <WebPageSchema
        url={`${SITE_URL}/fr/blog`}
        name="Blog Juridique et Immobilier | Office Notarial - Oran - Notaire"
        description="Articles sur le droit immobilier, les formalités notariales et la création de sociétés en Algérie, avec des repères utiles et des références officielles, dont le référentiel 2025–2026."
        breadcrumbs={[
          { name: "Accueil", item: `${SITE_URL}/fr` },
          { name: "Blog", item: `${SITE_URL}/fr/blog` }
        ]}
      />

      <UnifiedPageHeader
        lang="fr"
        badgeText="Blog Juridique et Immobilier"
        badgeIcon={<BookOpen className="w-4 h-4" />}
        eyebrow="Office notarial"
        title="Blog Juridique et Immobilier"
        description="Votre guide complet pour comprendre la législation immobilière, les procédures notariales et la création de sociétés en Algérie."
        breadcrumbs={[
          { name: 'Accueil', href: '/fr' },
          { name: 'Blog' },
        ]}
      >
        <Suspense fallback={null}>
          <BlogSearchBox />
        </Suspense>
      </UnifiedPageHeader>

      <Suspense fallback={<BlogResultsFallback posts={frBlogPosts} lang="fr" />}>
        <BlogResults posts={frBlogPosts} lang="fr" />
      </Suspense>
    </div>
  );
}
