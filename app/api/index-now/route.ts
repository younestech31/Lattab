import { NextRequest, NextResponse } from 'next/server';
import { validateBearerAuth } from '@/lib/utils/auth';
import { pingIndexNow } from '@/lib/utils/indexnow';
import { buildIndexNowUrlList } from '@/lib/utils/indexnowUrls';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 });
  }
  if (!validateBearerAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // IndexNow notifies participating search engines; it is not Google's Indexing API.
  // Build the list from the same canonical route registry used by the sitemap.
  const urlList = buildIndexNowUrlList();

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
