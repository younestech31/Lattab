import 'server-only';
import type { Metadata } from 'next';
import { SITE_URL, TITLE_TEMPLATE_SUFFIX, FR_TITLE_SUFFIX, OFFICE_INFO } from '@/lib/config';
import type { BlogPost } from '@/lib/data/blog';
import { BLOG_PAIRS_MAP, FR_TO_AR_BLOG_MAP } from '@/lib/data/localeMap';
import {
  enrichDescription,
  AR_DESCRIPTION_SUFFIX,
  FR_DESCRIPTION_SUFFIX,
  assertDescriptionLength,
  assertTitleLength,
} from '@/lib/utils/metaValidation';

export type BlogLang = 'ar' | 'fr';

/**
 * Legacy slug redirects, centralized (the two blog page trees previously
 * duplicated this in `generateMetadata` *and* the page body). The fast
 * edge redirects in `next.config.ts` still run first; this is the
 * belt-and-braces equivalent for direct renders.
 */
export function resolveLegacyBlogRedirect(lang: BlogLang, slug: string): string | null {
  if (lang === 'ar' && slug === 'acte-de-vente-immobilier-oran') {
    return '/blog/guide-acte-de-vente-immobilier';
  }
  if (lang === 'fr' && slug === 'guide-acte-de-vente-immobilier') {
    return '/fr/blog/acte-de-vente-immobilier-oran';
  }
  return null;
}

/** Counterpart slug in the other locale, from the canonical pair maps. */
export function counterpartBlogSlug(lang: BlogLang, post: BlogPost): string | undefined {
  return lang === 'ar'
    ? BLOG_PAIRS_MAP[post.slug]
    : post.arSlug || FR_TO_AR_BLOG_MAP[post.slug];
}

export function buildBlogMetadata(lang: BlogLang, post: BlogPost): Metadata {
  const isFr = lang === 'fr';
  const suffix = isFr ? FR_TITLE_SUFFIX : TITLE_TEMPLATE_SUFFIX;
  const hasSuffix = post.title.length + suffix.length <= 60;
  const renderedTitle = hasSuffix ? `${post.title}${suffix}` : post.title;
  // Arabic historically used a templated title when the suffix fits;
  // French always used an absolute title. Preserve both behaviours.
  const titleValue = !isFr && hasSuffix ? renderedTitle : { absolute: renderedTitle };

  assertTitleLength(renderedTitle, `${lang} blog slug: ${post.slug}`);

  if (process.env.NODE_ENV === 'development' && post.description.length < 70) {
    console.warn(`[SEO] Short description on slug "${post.slug}": ${post.description.length} chars`);
  }

  const enrichedDesc = enrichDescription(
    post.description,
    isFr ? FR_DESCRIPTION_SUFFIX : AR_DESCRIPTION_SUFFIX,
  );
  assertDescriptionLength(enrichedDesc, `${lang} blog slug: ${post.slug}`);

  const selfUrl = isFr ? `${SITE_URL}/fr/blog/${post.slug}` : `${SITE_URL}/blog/${post.slug}`;
  const counterpart = counterpartBlogSlug(lang, post);
  const counterpartUrl = counterpart
    ? isFr
      ? `${SITE_URL}/blog/${counterpart}`
      : `${SITE_URL}/fr/blog/${counterpart}`
    : undefined;

  const languages: Record<string, string> = isFr
    ? { 'fr-DZ': selfUrl }
    : { 'ar-DZ': selfUrl, 'x-default': selfUrl };
  if (counterpartUrl) {
    if (isFr) {
      languages['ar-DZ'] = counterpartUrl;
      languages['x-default'] = counterpartUrl;
    } else {
      languages['fr-DZ'] = counterpartUrl;
    }
  }

  const officeName = OFFICE_INFO.officeNameLong[lang];

  return {
    title: titleValue,
    description: enrichedDesc,
    authors: [{ name: officeName, url: SITE_URL }],
    alternates: {
      canonical: selfUrl,
      languages,
    },
    openGraph: {
      title: renderedTitle,
      description: enrichedDesc,
      url: selfUrl,
      siteName: officeName,
      locale: isFr ? 'fr_DZ' : 'ar_DZ',
      type: 'article',
      publishedTime: post.dateISO,
      ...(post.dateModified ? { modifiedTime: post.dateModified } : {}),
      authors: [officeName],
      section: post.category,
      tags: isFr
        ? [post.category, 'Droit Algérien', 'Notariat', 'Oran']
        : [post.category, 'قانون جزائري', 'توثيق', 'وهران'],
    },
    twitter: {
      card: 'summary_large_image',
      title: renderedTitle,
      description: enrichedDesc,
      images: [`${selfUrl}/opengraph-image`],
    },
  };
}
