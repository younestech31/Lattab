import Link from 'next/link';
import { Calendar, Clock } from 'lucide-react';
import { ReadingProgress } from '@/components/ReadingProgress';
import { SchemaScriptLoader } from '@/components/SchemaScriptLoader';
import ArticleActionLinks from '@/components/ArticleActionLinks';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import { RegisterAlternatePath } from '@/lib/i18n';
import { SITE_URL, OFFICE_INFO } from '@/lib/config';
import type { BlogPost } from '@/lib/data/blog';
import type { BlogLang } from '@/lib/seo/blogMetadata';

interface BlogPostViewProps {
  lang: BlogLang;
  post: BlogPost;
  counterpartSlug?: string;
  html: string;
  wordCount: number;
  relatedPosts: BlogPost[];
  clusterHeading: string;
}

const SERVICE_MAPPINGS: Record<BlogLang, Record<string, string>> = {
  ar: {
    'عقاري': 'عقود البيع والشراء العقارية',
    'شركات': 'تأسيس الشركات والمؤسسات',
    'جبائي': 'استشارة قانونية',
    'قانوني': 'استشارة قانونية',
  },
  fr: {
    'Immobilier': 'عقود البيع والشراء العقارية',
    'Sociétés': 'تأسيس الشركات والمؤسسات',
    'Fiscal': 'استشارة قانونية',
    'Juridique': 'استشارة قانونية',
  },
};

/**
 * Shared AR/FR article view (previously two near-identical 320-line pages
 * that had to be fixed in lockstep). Locale-specific copy lives in the
 * `copy` record below; everything structural is rendered once.
 */
export default function BlogPostView({
  lang,
  post,
  counterpartSlug,
  html,
  wordCount,
  relatedPosts,
  clusterHeading,
}: BlogPostViewProps) {
  const isFr = lang === 'fr';
  const isAr = !isFr;
  const prefix = isFr ? '/fr' : '';
  const officeName = OFFICE_INFO.officeNameLong[lang];
  const selfPath = `${prefix}/blog/${post.slug}`;

  const copy = isFr
    ? {
        eyebrow: 'Blog Juridique et Immobilier — Office Notarial',
        home: 'Accueil',
        blog: 'Blog',
        byline: "Par l'Office Public Notarial — Maître Lattab Mohamed",
        published: 'Publié le :',
        updated: 'Dernière mise à jour :',
        legalReview: 'Dernière revue juridique :',
        readTime: post.readTime,
        disclaimerBorder: 'border-l-4 rounded-r-lg',
        disclaimerTitle: 'Avis de non-responsabilité (Disclaimer):',
        disclaimerBody:
          "Cet article a été rédigé à des fins d'information et de sensibilisation uniquement, et les textes législatifs, fiscaux ou les procédures peuvent changer au fil du temps selon le Journal Officiel. Veuillez vous rapprocher de l'office notarial pour obtenir des conseils juridiques précis et mis à jour adaptés à votre situation personnelle.",
        usefulHeading: '🔗 Cela pourrait aussi vous être utile :',
        usefulLinks: [
          { href: '/fr/calculateur-prix-referentiel', label: '→ Calculez le prix de référence de votre bien immobilier à Oran en 2026' },
          { href: '/fr/services/vente-immobiliere', label: `→ Guide des actes de vente immobilière à Oran (${OFFICE_INFO.tribunal.fr})` },
          { href: '/fr/contact', label: "→ Coordonnées et horaires de réception de l'office" },
        ],
        relatedHeading: `Articles connexes : ${clusterHeading}`,
        authorUrl: `${SITE_URL}/fr`,
        publisherName: 'Office Notarial - Oran',
        websiteName: OFFICE_INFO.officeNameLong.fr,
      }
    : {
        eyebrow: 'المدونة القانونية والعقارية — ديوان التوثيق',
        home: 'الرئيسية',
        blog: 'المدونة',
        byline: 'بقلم الديوان العمومي للتوثيق — الأستاذ لعطب محمد',
        published: 'تاريخ النشر:',
        updated: 'آخر تحديث:',
        legalReview: 'آخر مراجعة قانونية:',
        readTime: `${post.readTime} قراءة`,
        disclaimerBorder: 'border-r-4 rounded-l-lg',
        disclaimerTitle: 'تنصل وإخلاء مسؤولية (Disclaimer):',
        disclaimerBody:
          'هذا المقال تم إعداده لأغراض إعلامية وتوعوية فقط، وقد تتغير النصوص القانونية والجبائية أو الإجراءات بمرور الوقت وفقاً للجريدة الرسمية. يرجى التقرب من مكتب الموثق للحصول على استشارة قانونية دقيقة ومحدثة تناسب وضعيتك الخاصة.',
        usefulHeading: '🔗 قد يفيدك أيضاً:',
        usefulLinks: [
          { href: '/calculateur-prix-referentiel', label: '← احسب السعر المرجعي لعقارك بوهران 2026' },
          { href: '/services/vente-immobiliere', label: `← دليل توثيق عقود البيع العقاري بـ${OFFICE_INFO.tribunal.ar}` },
          { href: '/contact', label: '← معلومات الاتصال وأوقات الاستقبال بالديوان' },
        ],
        relatedHeading: `مقالات ذات صلة في محور: ${clusterHeading}`,
        authorUrl: SITE_URL,
        publisherName: OFFICE_INFO.officeNameLong.ar,
        websiteName: 'الديوان العمومي للتوثيق — ديوان التوثيق ببلدية وهران',
      };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${SITE_URL}${selfPath}#article`,
    'headline': post.title,
    'description': post.description,
    'datePublished': post.dateISO,
    ...(post.dateModified ? { 'dateModified': post.dateModified } : {}),
    'author': {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#notary-office`,
      'name': officeName,
      'url': copy.authorUrl,
    },
    'publisher': {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#notary-office`,
      'name': copy.publisherName,
      'logo': {
        '@type': 'ImageObject',
        'url': `${SITE_URL}/logo.webp`,
        'width': 180,
        'height': 180,
      },
    },
    'image': {
      '@type': 'ImageObject',
      'url': `${SITE_URL}${selfPath}/opengraph-image`,
      'width': 1200,
      'height': 630,
    },
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': `${SITE_URL}${selfPath}`,
    },
    'inLanguage': isFr ? 'fr-DZ' : 'ar-DZ',
    'about': {
      '@type': 'Thing',
      'name': post.category,
    },
    'wordCount': wordCount,
    'isPartOf': {
      '@type': 'WebSite',
      'url': SITE_URL,
      'name': copy.websiteName,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': copy.home, 'item': `${SITE_URL}${prefix}` },
      { '@type': 'ListItem', 'position': 2, 'name': copy.blog, 'item': `${SITE_URL}${prefix}/blog` },
      { '@type': 'ListItem', 'position': 3, 'name': post.title, 'item': `${SITE_URL}${selfPath}` },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <RegisterAlternatePath
        paths={{
          ar: isAr ? `/blog/${post.slug}` : counterpartSlug ? `/blog/${counterpartSlug}` : '/blog',
          fr: isFr ? `/fr/blog/${post.slug}` : counterpartSlug ? `/fr/blog/${counterpartSlug}` : '/fr/blog',
        }}
      />
      <ReadingProgress />

      <UnifiedPageHeader
        lang={lang}
        badgeText={post.category}
        badgeIcon={<Calendar className="w-4 h-4" />}
        eyebrow={copy.eyebrow}
        title={post.title}
        breadcrumbs={[
          { name: copy.home, href: prefix || '/' },
          { name: copy.blog, href: `${prefix}/blog` },
          { name: post.title },
        ]}
      >
        <div className="flex flex-col items-center gap-2 text-xs sm:text-sm text-emerald-200/90 pt-1 font-medium">
          <p className="text-emerald-100/95">{copy.byline}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>{copy.published}</span>
              <time dateTime={post.dateISO}>{post.date}</time>
            </div>
            <span className="text-white/40" aria-hidden="true">·</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{copy.readTime}</span>
            </div>
            {post.dateModified && post.dateModified !== post.dateISO && (
              <>
                <span className="text-white/40" aria-hidden="true">·</span>
                <div className="flex items-center gap-1.5 text-emerald-200/75">
                  <span>{copy.updated}</span>
                  <time dateTime={post.dateModified}>
                    {new Date(post.dateModified).toLocaleDateString(isFr ? 'fr-DZ' : 'ar-DZ')}
                  </time>
                </div>
              </>
            )}
            {post.lastLegalReview && (
              <>
                <span className="text-white/40" aria-hidden="true">·</span>
                <div className="flex items-center gap-1.5 text-emerald-200/75">
                  <span>{copy.legalReview}</span>
                  <time dateTime={post.lastLegalReview}>
                    {new Date(post.lastLegalReview).toLocaleDateString(isFr ? 'fr-DZ' : 'ar-DZ')}
                  </time>
                </div>
              </>
            )}
          </div>
        </div>
      </UnifiedPageHeader>

      <div className="flex-grow -mt-6 relative z-20 pb-20" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="container mx-auto px-4 max-w-4xl">
          <article
            className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
            lang={lang}
          >
            <SchemaScriptLoader schemas={[articleSchema, breadcrumbSchema]} />
            <div className="p-8 md:p-12">
              <div
                className="prose prose-lg prose-emerald max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:leading-relaxed prose-a:text-emerald-600 prose-li:text-gray-600"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              <div className={`mt-12 p-6 bg-gray-50 ${copy.disclaimerBorder} border-emerald-500 text-sm text-gray-600`}>
                <span className="font-bold flex items-center gap-2 mb-2 text-gray-800 not-italic">
                  {copy.disclaimerTitle}
                </span>
                {copy.disclaimerBody}
              </div>
            </div>
          </article>

          <div className="mt-12 p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
            <h3 className="font-bold text-gray-800 mb-3">{copy.usefulHeading}</h3>
            <ul className="space-y-2">
              {copy.usefulLinks.map((link, index) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`hover:underline font-medium ${index === copy.usefulLinks.length - 1 ? 'text-emerald-700' : 'text-emerald-600'}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {relatedPosts.length > 0 && (
            <div className="mt-12">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">{copy.relatedHeading}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.id}
                    href={`${prefix}/blog/${related.slug}`}
                    className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group block flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-emerald-600 mb-2">{related.category}</p>
                      <h4 className="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-2 mb-2 text-sm leading-snug">
                        {related.title}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{related.description}</p>
                    </div>
                    <p className="text-xs text-gray-400 flex items-center gap-1 pt-2 border-t border-gray-50">
                      <Calendar className="w-3 h-3" />
                      {related.date}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12">
            <ArticleActionLinks
              serviceTag={post.category}
              bookingServiceValue={SERVICE_MAPPINGS[lang][post.category] || 'خدمات أخرى'}
              slug={post.slug}
              lang={lang}
              category={post.category}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
