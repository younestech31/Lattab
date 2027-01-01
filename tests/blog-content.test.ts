import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import matter from 'gray-matter';

const root = process.cwd();

const ALLOWED_CATEGORIES = {
  ar: new Set(['عقاري', 'شركات', 'قانوني']),
  fr: new Set(['Immobilier', 'Sociétés', 'Juridique']),
};

/** Canonical H2 headings every article must contain (see docs/BLOG-EDITORIAL-GUIDE.md). */
const REQUIRED_HEADINGS = {
  ar: ['مقدمة', 'خدمات وروابط ذات صلة', 'خلاصة وتنبيه إرشادي', 'المراجع والمصادر الرسمية'],
  fr: ['Introduction', 'Liens utiles', 'Avertissement légal', 'Références et sources officielles'],
};

const REQUIRED_FRONTMATTER = [
  'title',
  'description',
  'dateISO',
  'dateModified',
  'lastLegalReview',
  'category',
  'language',
  'readTime',
  'icon',
  'tags',
] as const;

function assertValidDate(value: unknown, label: string, required: boolean): void {
  if (value == null || value === '') {
    assert.ok(!required, `${label} is required`);
    return;
  }
  assert.equal(typeof value, 'string', `${label} must be a string`);
  assert.match(value as string, /^\d{4}-\d{2}-\d{2}$/, `${label} must be YYYY-MM-DD`);
  const parsed = new Date(`${value}T00:00:00.000Z`);
  assert.equal(parsed.toISOString().slice(0, 10), value, `${label} must be a real calendar date`);
}

test('every committed article has valid frontmatter (loader throws otherwise)', () => {
  const dirs: Array<{ dir: string; locale: 'ar' | 'fr' }> = [
    { dir: path.join(root, 'content/blog'), locale: 'ar' },
    { dir: path.join(root, 'content/blog/fr'), locale: 'fr' },
  ];

  let checked = 0;
  const today = new Date().toISOString().slice(0, 10);
  for (const { dir, locale } of dirs) {
    const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
    assert.ok(files.length > 0, `no articles in ${dir}`);
    for (const file of files) {
      checked++;
      const { data, content } = matter(readFileSync(path.join(dir, file), 'utf-8'));
      const label = `${locale}/${file}`;
      assert.equal(typeof data.title, 'string', `${label}: title must be a string`);
      assert.ok((data.title as string).trim().length > 0, `${label}: title must be non-empty`);
      assert.equal(typeof data.description, 'string', `${label}: description must be a string`);
      assert.ok(
        (data.description as string).trim().length >= 30,
        `${label}: description looks too short for SEO (<30 chars)`,
      );
      assert.ok(
        (data.description as string).trim().length >= 115,
        `${label}: description is below the 115-160 char SEO target`,
      );
      assertValidDate(data.dateISO, `${label}: dateISO`, true);
      assertValidDate(data.dateModified, `${label}: dateModified`, false);
      assertValidDate(data.lastLegalReview, `${label}: lastLegalReview`, false);
      if (locale === 'fr') {
        assert.equal(typeof data.arSlug, 'string', `${label}: arSlug is required for pair mapping`);
      }

      // Editorial contract enforced for every new article as well as the existing corpus.
      for (const field of REQUIRED_FRONTMATTER) {
        assert.ok(data[field] != null && data[field] !== '', `${label}: ${field} is required`);
      }
      assert.ok(
        ALLOWED_CATEGORIES[locale].has(data.category as string),
        `${label}: category must be one of ${[...ALLOWED_CATEGORIES[locale]].join(', ')}`,
      );
      assert.equal(data.language, locale, `${label}: language must match the folder`);
      assert.match(String(data.readTime), /^\d+$/, `${label}: readTime must be a numeric string`);
      assert.ok(Array.isArray(data.tags) && data.tags.length > 0, `${label}: tags must be non-empty`);
      assert.ok(
        (data.dateModified as string) >= (data.dateISO as string),
        `${label}: dateModified cannot precede dateISO`,
      );
      assert.ok(
        (data.lastLegalReview as string) >= (data.dateISO as string),
        `${label}: lastLegalReview cannot precede dateISO`,
      );
      assert.ok(
        (data.lastLegalReview as string) >= (data.dateModified as string),
        `${label}: lastLegalReview cannot precede dateModified (re-review after editing)`,
      );
      assert.ok(
        (data.lastLegalReview as string) <= today,
        `${label}: lastLegalReview cannot be in the future`,
      );
      assert.ok(
        (data.description as string).length <= 160,
        `${label}: description exceeds the 160-char SEO limit`,
      );
      const titleLimit = locale === 'ar' ? 47 : 45;
      assert.ok(
        (data.title as string).length <= titleLimit,
        `${label}: title is ${(data.title as string).length} chars; keep <= ${titleLimit} so the site suffix fits inside the 60-char SERP limit`,
      );

      const headings = [...content.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
      for (const heading of REQUIRED_HEADINGS[locale]) {
        assert.ok(headings.includes(heading), `${label}: missing required section "## ${heading}"`);
      }
      assert.equal(
        headings[headings.length - 1],
        REQUIRED_HEADINGS[locale][REQUIRED_HEADINGS[locale].length - 1],
        `${label}: official references must be the last section`,
      );
      assert.match(
        content,
        /\]\(https:\/\//,
        `${label}: at least one official HTTPS reference is required`,
      );
    }
  }
  assert.ok(checked >= 50, `expected the full corpus, checked only ${checked}`);
});
