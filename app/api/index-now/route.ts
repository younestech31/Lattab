import { NextRequest, NextResponse } from 'next/server';
import { SITE_URL } from '@/lib/config';
import { blogPosts, frBlogPosts } from '@/lib/data/blog';
import { STATIC_LOCALE_MAP } from '@/lib/data/localeMap';
import { validateBearerAuth } from '@/lib/utils/auth';
import { pingIndexNow } from '@/lib/utils/indexnow';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 });
  }
  if (!validateBearerAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const base = SITE_URL;
  // IndexNow notifies participating search engines; it is not Google's Indexing API.
  // Build the list from the same canonical route registry used by the sitemap.
  const staticUrls = STATIC_LOCALE_MAP.flatMap((entry) => [
    new URL(entry.arPath, base).toString(),
    ...(entry.frPath ? [new URL(entry.frPath, base).toString()] : []),
  ]);
  const articleUrls = [
    ...blogPosts.map((post) => new URL(`/blog/${post.slug}`, base).toString()),
    ...frBlogPosts.map((post) => new URL(`/fr/blog/${post.slug}`, base).toString()),
  ];
  const urlList = Array.from(new Set([...staticUrls, ...articleUrls]));

  const result = await pingIndexNow(urlList);
  if (!result.success) {
    return NextResponse.json(
      { error: 'IndexNow submission failed', status: result.status },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { pinged: urlList.length, urls: urlList },
    { headers: { 'Content-Type': 'application/json' } },
  );
}
