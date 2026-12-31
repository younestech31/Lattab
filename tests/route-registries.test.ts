import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import matter from 'gray-matter';
import { KNOWN_STATIC_ROUTES } from '../lib/data/knownRoutes';
import { STATIC_LOCALE_MAP, BLOG_PAIRS_MAP, FR_TO_AR_BLOG_MAP } from '../lib/data/localeMap';

const root = process.cwd();

function collectStaticPageRoutes(dir: string, prefix = ''): string[] {
  const routes: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith('[')) continue; // dynamic segment
      // Route groups like (ar) and (fr) do not appear in the URL.
      const segment = /^\(.*\)$/.test(entry.name) ? prefix : `${prefix}/${entry.name}`;
      routes.push(...collectStaticPageRoutes(full, segment));
    } else if (entry.name === 'page.tsx') {
      routes.push(prefix === '' ? '/' : prefix);
    }
  }
  return routes;
}

test('every static page route is registered as indexable (else middleware noindexes it)', () => {
  const routes = collectStaticPageRoutes(path.join(root, 'app'));
  assert.ok(routes.length > 10, `expected many routes, found ${routes.length}`);
  const missing = routes.filter((route) => !KNOWN_STATIC_ROUTES.has(route));
  assert.deepEqual(missing, [], `routes missing from STATIC_LOCALE_MAP/KNOWN_STATIC_ROUTES: ${missing.join(', ')}`);
});

test('every STATIC_LOCALE_MAP entry has a real page file', () => {
  const missing: string[] = [];
  for (const entry of STATIC_LOCALE_MAP) {
    const hasPage = (parts: string[]) => {
      // AR/FR route groups do not affect URL paths.
      const candidates = [['(ar)', ...parts], ['(fr)', ...parts], parts];
      for (const candidate of candidates) {
        if (existsSync(path.join(root, 'app', ...candidate, 'page.tsx'))) return true;
        // Entries under a dynamic route folder (e.g. /services/[slug]) are covered by it.
        for (let i = candidate.length - 1; i >= 1; i--) {
          if (existsSync(path.join(root, 'app', ...candidate.slice(0, i), '[slug]', 'page.tsx'))) {
            return true;
          }
        }
      }
      return false;
    };
    const arParts = entry.arPath === '/' ? [] : entry.arPath.split('/').filter(Boolean);
    if (!hasPage(arParts)) missing.push(`ar ${entry.arPath}`);
    if (entry.frPath) {
      if (!hasPage(entry.frPath.split('/').filter(Boolean))) missing.push(`fr ${entry.frPath}`);
    }
  }
  assert.deepEqual(missing, [], `registry entries without pages: ${missing.join(', ')}`);
});

test('blog pair maps are exact inverses and match the Markdown files + frontmatter', () => {
  const arSlugs = readdirSync(path.join(root, 'content/blog'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3));
  const frSlugs = readdirSync(path.join(root, 'content/blog/fr'))
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.slice(0, -3));

  for (const ar of arSlugs) {
    const fr = BLOG_PAIRS_MAP[ar];
    assert.ok(fr && frSlugs.includes(fr), `ar/${ar} has no valid fr pair`);
    assert.equal(FR_TO_AR_BLOG_MAP[fr], ar, `pair mismatch for ${ar} <-> ${fr}`);
  }
  for (const fr of frSlugs) {
    const ar = FR_TO_AR_BLOG_MAP[fr];
    assert.ok(ar && arSlugs.includes(ar), `fr/${fr} has no valid ar pair`);
    assert.equal(BLOG_PAIRS_MAP[ar], fr, `pair mismatch for ${fr} <-> ${ar}`);

    const { data } = matter(
      readFileSync(path.join(root, 'content/blog/fr', `${fr}.md`), 'utf-8'),
    );
    assert.equal(data.arSlug, ar, `fr/${fr} frontmatter arSlug must match FR_TO_AR_BLOG_MAP`);
  }
});
