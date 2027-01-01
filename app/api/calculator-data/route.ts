import { NextRequest, NextResponse } from 'next/server';
import { getPricesForCalculator } from '@/lib/utils/dataMapper';
import { buildCalculatorEtag } from '@/lib/utils/calculatorEtag';
import { PriceRefCommune } from '@/lib/types';
import { parsePriceRefData } from '@/lib/types/price-reference-schema';
import { SUPPORTED_WILAYA_CODES } from '@/lib/data/wilayas';
import { checkApiRateLimit, calculatorRateLimiter } from '@/lib/utils/apiRateLimit';
import { z } from 'zod';

export const runtime = 'nodejs';

export interface CalculatorApiResponse {
  data: unknown;
  communes: string[];
  regionId: string | null;
}

export interface CalculatorApiErrorResponse {
  error: string;
  details?: unknown;
}

const QuerySchema = z.object({
  wilaya: z.enum(SUPPORTED_WILAYA_CODES),
  mode: z.enum(['sale', 'rent']).default('sale'),
  region: z.string().max(400).optional(),
});

type Wilaya = z.infer<typeof QuerySchema>['wilaya'];

async function loadWilayaData(wilaya: Wilaya, mode: 'sale' | 'rent'): Promise<PriceRefCommune[]> {
  const suffix = mode === 'sale' ? 'transactions' : 'locations';
  // `wilaya` is validated against the SUPPORTED_WILAYA_CODES enum above,
  // so this template can only resolve to the bundled per-wilaya modules.
  const mod = (await import(`@/lib/data/${wilaya}-price-reference-${suffix}`)) as Record<string, unknown>;
  // Prefer the conventionally named export (camelCased: `oum-el-bouaghi` ->
  // `oumElBouaghiPriceReferenceTransactions`); fall back to the first array
  // export for legacy files. Either way the result is schema-validated.
  const camelWilaya = wilaya.replace(/-([a-z])/g, (_match, ch: string) => ch.toUpperCase());
  const named = mod[`${camelWilaya}PriceReference${suffix === 'transactions' ? 'Transactions' : 'Locations'}`];
  const raw = Array.isArray(named)
    ? named
    : (Object.values(mod).find((val) => Array.isArray(val)) ?? []);
  return parsePriceRefData(raw, `${wilaya}-price-reference-${suffix}`);
}

export async function GET(request: NextRequest) {
  const rateLimited = checkApiRateLimit(request, calculatorRateLimiter);
  if (rateLimited) return rateLimited;

  const parsed = QuerySchema.safeParse({
    wilaya: request.nextUrl.searchParams.get('wilaya'),
    mode: request.nextUrl.searchParams.get('mode') ?? 'sale',
    region: request.nextUrl.searchParams.get('region') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json<CalculatorApiErrorResponse>(
      { error: 'Invalid parameters', details: parsed.error.flatten() },
      {
        status: 400,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  const { wilaya, mode, region } = parsed.data;

  try {
    const dataSource = await loadWilayaData(wilaya, mode);

    // If no region set, get the first one for initialization
    let regionId = region || (dataSource[0] ? dataSource[0].commune : null);

    let result = null;
    if (regionId) {
      result = getPricesForCalculator(dataSource, regionId, mode);
      // Fallback if regionId has mismatched spelling between rent/sale or was not found.
      // The *actual* region used is returned as `regionId` (and used in the
      // ETag below) so clients can sync their selection instead of silently
      // displaying one commune's prices under another's name.
      if (!result && dataSource[0]) {
        regionId = dataSource[0].commune;
        result = getPricesForCalculator(dataSource, regionId, mode);
      }
    }

    const etag = buildCalculatorEtag(wilaya, mode, regionId, dataSource);
    const ifNoneMatch = request.headers.get('If-None-Match');

    if (ifNoneMatch === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          'ETag': etag,
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
          'Vary': 'Accept-Encoding',
        },
      });
    }

    const communes = dataSource.map((c) => c.commune);

    return NextResponse.json<CalculatorApiResponse>(
      { data: result, communes, regionId },
      {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
          'ETag': etag,
          'Vary': 'Accept-Encoding',
        },
      },
    );
  } catch {
    return NextResponse.json<CalculatorApiErrorResponse>(
      { error: 'Internal Server Error' },
      {
        status: 500,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
