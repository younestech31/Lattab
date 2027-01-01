import type { MetadataRoute } from 'next';
import { naeSitemap } from '@/lib/seo/naeSitemap';

export const revalidate = 86400;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function renderUrl(entry: MetadataRoute.Sitemap[number]): string {
  const lastmod = entry.lastModified
    ? `<lastmod>${entry.lastModified instanceof Date ? entry.lastModified.toISOString() : escapeXml(String(entry.lastModified))}</lastmod>`
    : '';
  const alternates = entry.alternates?.languages
    ? Object.entries(entry.alternates.languages)
        .filter((pair): pair is [string, string] => Boolean(pair[1]))
        .map(([lang, url]) => `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(url)}"/>`)
        .join('')
    : '';
  return `<url><loc>${escapeXml(entry.url)}</loc>${lastmod}${alternates}</url>`;
}

/** Programmatic NAE code sitemap (AR + FR), split out of the core /sitemap.xml. */
export function GET() {
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...naeSitemap().map(renderUrl),
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
