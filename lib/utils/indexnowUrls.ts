import { SITE_URL } from '@/lib/config';
import { blogPosts, frBlogPosts } from '@/lib/data/blog';
import { STATIC_LOCALE_MAP } from '@/lib/data/localeMap';

/**
 * Canonical IndexNow URL list: every registered static route (AR + FR)
 * plus every published blog article. Single source of truth shared by
 * `/api/index-now` (cron) and `/api/deploy-hook` so the two callers can
 * never diverge again (the deploy hook previously hardcoded 5 pages).
 */
export function buildIndexNowUrlList(): string[] {
  const base = SITE_URL;
  const staticUrls = STATIC_LOCALE_MAP.flatMap((entry) => [
    new URL(entry.arPath, base).toString(),
    ...(entry.frPath ? [new URL(entry.frPath, base).toString()] : []),
  ]);
  const articleUrls = [
    ...blogPosts.map((post) => new URL(`/blog/${post.slug}`, base).toString()),
    ...frBlogPosts.map((post) => new URL(`/fr/blog/${post.slug}`, base).toString()),
  ];
  return Array.from(new Set([...staticUrls, ...articleUrls]));
}
