import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/config';

export interface LocalePageMetadataOptions {
  lang: 'ar' | 'fr';
  /** Arabic path, e.g. `/services` or `/` for the home page. */
  arPath: string;
  /** French path, e.g. `/fr/services`, or `null` when no French version exists. */
  frPath: string | null;
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterDescription?: string;
  ogType?: Extract<NonNullable<Metadata['openGraph']>, { type?: string }>['type'];
  siteName?: string;
  alternateLocale?: string;
  /** Defaults to `${SITE_URL}/og-image.jpg` (1200×630). */
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  /** Set false for pages that historically omit the Twitter image. */
  twitterImage?: boolean;
}

function urlFor(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

/**
 * Canonical + hreflang + OpenGraph + Twitter metadata for a localized
 * static page. Previously every page hand-copied this ~35-line block,
 * which is how canonical/hreflang drift crept in between locales.
 * (Alternates must stay at leaf pages, never the root layout.)
 */
export function buildLocaleMetadata(options: LocalePageMetadataOptions): Metadata {
  const isFr = options.lang === 'fr';
  const selfPath = isFr && options.frPath ? options.frPath : options.arPath;
  const selfUrl = urlFor(selfPath);
  const arUrl = urlFor(options.arPath);

  const ogTitle = options.ogTitle ?? options.title;
  const ogDescription = options.ogDescription ?? options.description;
  const image = options.image ?? `${SITE_URL}/og-image.jpg`;

  return {
    title: { absolute: options.title },
    description: options.description,
    alternates: {
      canonical: selfUrl,
      languages: {
        'ar-DZ': arUrl,
        ...(options.frPath ? { 'fr-DZ': urlFor(options.frPath) } : {}),
        'x-default': arUrl,
      },
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: selfUrl,
      siteName: options.siteName ?? (isFr ? 'Office Notarial - Oran' : 'ديوان التوثيق ببلدية وهران'),
      locale: isFr ? 'fr_DZ' : 'ar_DZ',
      ...(options.alternateLocale ? { alternateLocale: [options.alternateLocale] } : {}),
      type: options.ogType ?? 'website',
      images: [
        {
          url: image,
          width: options.imageWidth ?? 1200,
          height: options.imageHeight ?? 630,
          alt: options.imageAlt ?? ogTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: options.twitterDescription ?? ogDescription,
      ...(options.twitterImage === false ? {} : { images: [image] }),
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}
