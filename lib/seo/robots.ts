import { isKnownPublicRoute } from "../data/knownRoutes";
import { isIndexableNAECode } from "../data/naeIndexableCodes";

export const INDEXABLE_ROBOTS_HEADER =
  "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
export const NOINDEX_ROBOTS_HEADER = "noindex, follow";

export interface RobotsHeaderInput {
  /** Kept for callers/tests; robots directives never branch on HTTP method. */
  method: string;
  pathname: string;
  hasSearchParams: boolean;
}

const NAE_CODE_ROUTE = /^\/(?:fr\/)?nae\/([0-9]{6})$/;

/**
 * Single source of truth for the HTTP X-Robots-Tag on public HTML routes.
 *
 * GET and HEAD always receive the identical directive: crawling bots that
 * issue HEAD (or a GET without rendering meta tags) must see indexability
 * consistent with the rendered page metadata. Query-string variants, unknown
 * routes, and NAE codes without localized indexable content are noindex.
 */
export function getRobotsHeader({
  pathname,
  hasSearchParams,
}: RobotsHeaderInput): string {
  if (hasSearchParams || !isKnownPublicRoute(pathname)) {
    return NOINDEX_ROBOTS_HEADER;
  }

  const naeCode = pathname.match(NAE_CODE_ROUTE)?.[1];
  if (naeCode && !isIndexableNAECode(naeCode)) {
    return NOINDEX_ROBOTS_HEADER;
  }

  return INDEXABLE_ROBOTS_HEADER;
}
