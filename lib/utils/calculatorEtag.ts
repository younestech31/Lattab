import { createHash } from 'node:crypto';
import type { PriceRefCommune } from '@/lib/types';

/**
 * Strong ETag over wilaya + mode + the resolved commune + a hash of the
 * dataset. The previous ETag was a function of the query string only, so
 * after a price-data deploy conditional clients/CDNs received `304`
 * forever for unchanged queries — stale prices could never update.
 */
export function buildCalculatorEtag(
  wilaya: string,
  mode: string,
  regionId: string | null,
  dataSource: PriceRefCommune[],
): string {
  const hash = createHash('sha256')
    .update(wilaya)
    .update(mode)
    .update(regionId ?? 'none')
    .update(JSON.stringify(dataSource))
    .digest('hex')
    .slice(0, 32);
  // Commune names can contain double quotes (e.g. PARTIE "EST"), which are
  // illegal inside an HTTP opaque-tag: strip them from the readable segment.
  // The hash above still covers the raw regionId, so uniqueness is unchanged.
  const regionSegment = (regionId ?? 'default').replace(/["\\]/g, '').replace(/\s+/g, ' ').trim();
  return `"${wilaya}-${mode}-${regionSegment}-${hash}"`;
}
