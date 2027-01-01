import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getRobotsHeader, INDEXABLE_ROBOTS_HEADER, NOINDEX_ROBOTS_HEADER } from '../lib/seo/robots';
import { isKnownPublicRoute } from '../lib/data/knownRoutes';
import { isIndexableNAECode } from '../lib/data/naeIndexableCodes';

const cleanGet = (pathname: string) =>
  getRobotsHeader({ method: 'GET', pathname, hasSearchParams: false });
const cleanHead = (pathname: string) =>
  getRobotsHeader({ method: 'HEAD', pathname, hasSearchParams: false });

test('keeps clean static Arabic and French public pages explicitly indexable on GET and HEAD', () => {
  for (const pathname of ['/', '/fr', '/blog', '/fr/blog', '/nae', '/fr/nae', '/services', '/contact']) {
    assert.equal(cleanGet(pathname), INDEXABLE_ROBOTS_HEADER, pathname);
    assert.equal(cleanHead(pathname), INDEXABLE_ROBOTS_HEADER, `${pathname} HEAD`);
  }
});

test('dynamic article and NAE routes get the same indexable header on GET and HEAD', () => {
  const examples = [
    '/blog/mainlevee-hypotheque-apres-credit-algerie',
    '/blog/declaration-plus-value-gn17-vente-immobilier-algerie',
    '/fr/blog/comparaison-eurl-sarl-spa-algerie-2026',
    '/fr/blog/taxe-fonciere-gn31-algerie',
    '/nae/101101',
    '/fr/nae/101101',
    '/nae/101114',
    '/fr/nae/101114',
  ];

  for (const pathname of examples) {
    assert.equal(isKnownPublicRoute(pathname), true, pathname);
    assert.equal(cleanGet(pathname), INDEXABLE_ROBOTS_HEADER, pathname);
    assert.equal(cleanHead(pathname), cleanGet(pathname), `${pathname} HEAD`);
  }
});

test('every Markdown article is recognized as a public route', () => {
  const root = process.cwd();
  const arabicDir = path.join(root, 'content', 'blog');
  const frenchDir = path.join(arabicDir, 'fr');
  const cases = [
    { dir: arabicDir, prefix: '/blog/' },
    { dir: frenchDir, prefix: '/fr/blog/' },
  ];

  for (const { dir, prefix } of cases) {
    const files = readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'));

    assert.ok(files.length > 0, `Expected Markdown articles in ${dir}`);

    for (const file of files) {
      const slug = file.name.slice(0, -'.md'.length);
      const pathname = `${prefix}${slug}`;
      assert.equal(isKnownPublicRoute(pathname), true, pathname);
      assert.equal(cleanGet(pathname), INDEXABLE_ROBOTS_HEADER, pathname);
    }
  }
});

test('NAE codes without localized indexable content are noindex on GET and HEAD', () => {
  for (const pathname of ['/nae/000000', '/fr/nae/000000', '/nae/123456', '/fr/nae/123456']) {
    assert.equal(isKnownPublicRoute(pathname), true, pathname);
    assert.equal(cleanGet(pathname), NOINDEX_ROBOTS_HEADER, pathname);
    assert.equal(cleanHead(pathname), NOINDEX_ROBOTS_HEADER, `${pathname} HEAD`);
  }
});

test('edge NAE indexability lookup matches the bundled dataset rule', () => {
  let activities: Array<Record<string, string>> = [];
  for (let sector = 1; sector <= 7; sector++) {
    const file = path.join(process.cwd(), 'data', 'nae', `sector-${sector}.json`);
    activities = activities.concat(JSON.parse(readFileSync(file, 'utf8')));
  }

  const isIndexable = (activity: Record<string, string>) =>
    Boolean(activity.label_ar?.trim()) &&
    activity.label_ar.trim() !== '#NOM?' &&
    Boolean(activity.label_fr?.trim()) &&
    activity.label_fr.trim() !== '#NOM?' &&
    (activity.contenue_fr?.trim().length ?? 0) >= 60;

  for (const activity of activities) {
    assert.equal(isIndexableNAECode(activity.code), isIndexable(activity), activity.code);
  }
});

test('keeps query-string variants out of the index', () => {
  const variants = [
    { pathname: '/', hasSearchParams: true },
    { pathname: '/?service=vente', hasSearchParams: true },
    { pathname: '/blog', hasSearchParams: true },
    { pathname: '/fr/blog', hasSearchParams: true },
    { pathname: '/blog/mainlevee-hypotheque-apres-credit-algerie', hasSearchParams: true },
    { pathname: '/nae/123456', hasSearchParams: true },
  ];

  for (const item of variants) {
    assert.equal(
      getRobotsHeader({ method: 'GET', ...item }),
      NOINDEX_ROBOTS_HEADER,
      item.pathname,
    );
  }

  assert.equal(cleanGet('/'), INDEXABLE_ROBOTS_HEADER);
});

test('never marks unknown routes as indexable', () => {
  assert.equal(
    getRobotsHeader({
      method: 'GET',
      pathname: '/not-a-public-route',
      hasSearchParams: false,
    }),
    NOINDEX_ROBOTS_HEADER,
  );
});
