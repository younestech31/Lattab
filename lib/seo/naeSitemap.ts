import { MetadataRoute } from 'next';
import { SITE_URL as base } from '@/lib/config';
import { getNAEActivities, getNAEDatasetManifest } from '@/lib/nae/data';
import { isNAEActivityIndexable } from '@/lib/nae/seo';

/** Programmatic sitemap: all indexable NAE activity code pages (AR + FR). */
export function naeSitemap(): MetadataRoute.Sitemap {
  const manifest = getNAEDatasetManifest();
  const importedAt = Date.parse(manifest.imported_at);
  const naeLastModified = Number.isFinite(importedAt) ? new Date(importedAt) : undefined;

  return getNAEActivities().flatMap((activity) => {
    const arIndexable = isNAEActivityIndexable(activity, 'ar');
    const frIndexable = isNAEActivityIndexable(activity, 'fr');
    if (!arIndexable && !frIndexable) return [];

    const arUrl = `${base}/nae/${activity.code}`;
    const frUrl = `${base}/fr/nae/${activity.code}`;
    const languages: Record<string, string> = {};
    if (arIndexable) languages['ar-DZ'] = arUrl;
    if (frIndexable) languages['fr-DZ'] = frUrl;
    languages['x-default'] = arIndexable ? arUrl : frUrl;

    const entries: MetadataRoute.Sitemap = [];
    if (arIndexable) {
      entries.push({
        url: arUrl,
        ...(naeLastModified ? { lastModified: naeLastModified } : {}),
        changeFrequency: 'yearly',
        priority: 0.45,
        alternates: { languages },
      });
    }
    if (frIndexable) {
      entries.push({
        url: frUrl,
        ...(naeLastModified ? { lastModified: naeLastModified } : {}),
        changeFrequency: 'yearly',
        priority: 0.45,
        alternates: { languages },
      });
    }
    return entries;
  });
}
