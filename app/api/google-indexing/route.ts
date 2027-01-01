import { NextRequest, NextResponse } from 'next/server';
import { pingIndexNow as notifyIndexNow } from '@/lib/utils/indexnow';
import { validateBearerAuth } from '@/lib/utils/auth';
import { readJsonBody } from '@/lib/utils/requestBody';
import { z } from 'zod';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Legacy route name kept for compatibility. Google's Indexing API only
 * accepts JobPosting/BroadcastEvent content, which this site does not have,
 * so no Google notification is sent. PUT is an authenticated IndexNow hook
 * that submits explicitly supplied URLs (see /api/index-now for the
 * registry-wide variant). GET/POST were removed: they only ever returned 410.
 */
const PutBodySchema = z.object({
  urls: z.array(z.string().url()).max(100).optional(),
});

function checkAuth(req: NextRequest): NextResponse | null {
  if (process.env.NODE_ENV !== 'development' && !process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 });
  }
  if (!validateBearerAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export async function PUT(req: NextRequest) {
  const authError = checkAuth(req);
  if (authError) return authError;

  // Byte-limited body parsing like every other POST/PUT route — never
  // buffer an unbounded body via `req.json()`. An absent body means
  // "no URLs supplied" (200), preserving the previous empty-body contract.
  let body: unknown = {};
  if (req.body) {
    const result = await readJsonBody(req, 16_384);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    body = result.data;
  }
  const parsed = PutBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body parameter', details: parsed.error.flatten() }, { status: 400 });
  }

  // Do not rely on an implicit global blog-post list: submit only explicitly supplied URLs.
  const blogUrls = parsed.data.urls ?? [];
  if (blogUrls.length === 0) {
    return NextResponse.json({ message: 'No blog post URLs supplied' }, { status: 200 });
  }

  const ping = await notifyIndexNow(blogUrls);
  if (!ping.success) {
    return NextResponse.json(
      { error: 'IndexNow submission failed', status: ping.status },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { message: 'IndexNow submitted', count: blogUrls.length },
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}
