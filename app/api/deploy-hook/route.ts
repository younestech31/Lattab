import { NextResponse } from 'next/server';
import { pingIndexNow } from '@/lib/utils/indexnow';
import { buildIndexNowUrlList } from '@/lib/utils/indexnowUrls';
import { validateBearerAuth } from '@/lib/utils/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.DEPLOY_HOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'DEPLOY_HOOK_SECRET not configured' }, { status: 503 });
  }
  if (!validateBearerAuth(request, secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Same canonical list as the cron route (`/api/index-now`) — see
  // `lib/utils/indexnowUrls.ts`. Previously this route hardcoded 5
  // static pages and silently missed every newly registered route.
  const allUrls = buildIndexNowUrlList();

  const ping = await pingIndexNow(allUrls);
  if (!ping.success) {
    return NextResponse.json(
      { error: 'IndexNow submission failed', status: ping.status, submitted: 0 },
      { status: 502 },
    );
  }

  const result = {
    submitted: allUrls.length,
    urls: allUrls,
  };

  console.log('[deploy-hook:indexnow]', result);

  return NextResponse.json(result);
}
