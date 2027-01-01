import 'server-only';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface BlogPost {
  id: string;
  slug: string;
  icon: string;
  title: string;
  description: string;
  date: string;
  dateISO: string;
  dateModified?: string;
  lastLegalReview?: string;
  category: string;
  readTime: string;
  language: 'ar' | 'fr';
  tags?: string[];
  arSlug?: string;
}

function parseFrontmatterDate(value: unknown, file: string, field: string, required: boolean): string | undefined {
  if (value == null || value === '') {
    if (required) throw new Error(`Missing required ${field} in ${file}`);
    return undefined;
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Invalid ${field} in ${file}; expected YYYY-MM-DD`);
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid ${field} in ${file}; expected a real calendar date`);
  }
  return value;
}

function loadBlogPostsForLocale(locale: 'ar' | 'fr'): BlogPost[] {
  const isFr = locale === 'fr';
  const contentDir = path.join(process.cwd(), 'content', 'blog', ...(isFr ? ['fr'] : []));
  if (!fs.existsSync(contentDir)) return [];

  const files = fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const posts: BlogPost[] = files.map((file) => {
    const slug = file.replace(/\.md$/, '');
    const displayFile = `content/blog/${isFr ? 'fr/' : ''}${file}`;
    const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
    const { data } = matter(raw);

    // Require real publication dates; never synthesize SEO dates.
    // A malformed article fails the build loudly (naming the file) rather
    // than silently publishing wrong metadata — tests/blog-content.test.ts
    // guards every committed article.
    const dateISO = parseFrontmatterDate(data.dateISO, displayFile, 'dateISO', true)!;
    const dateModified = parseFrontmatterDate(data.dateModified, displayFile, 'dateModified', false);
    const lastLegalReview = parseFrontmatterDate(
      data.lastLegalReview,
      displayFile,
      'lastLegalReview',
      false,
    );
    const formattedDate = new Date(`${dateISO}T00:00:00`).toLocaleDateString(isFr ? 'fr-DZ' : 'ar-DZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return {
      id: slug, // Using slug as id for compatibility
      slug,
      icon: data.icon || 'FileText',
      title: data.title ?? slug,
      description: data.description ?? '',
      date: formattedDate,
      dateISO,
      ...(dateModified ? { dateModified } : {}),
      ...(lastLegalReview ? { lastLegalReview } : {}),
      category: data.category ?? (isFr ? 'Général' : 'عام'),
      readTime: data.readTime ? `${data.readTime} ${isFr ? 'minutes' : 'دقائق'}` : isFr ? '5 minutes' : '5 دقائق',
      language: data.language ?? locale,
      tags: data.tags,
      arSlug: data.arSlug,
    } satisfies BlogPost;
  });

  const today = new Date().toISOString().split('T')[0];
  const future = posts.filter((post) => post.dateISO > today);
  if (future.length > 0 && process.env.NODE_ENV === 'development') {
    console.warn(
      `[blog] ${future.length} future-dated article(s) hidden until their publication date: ${future
        .map((p) => p.slug)
        .join(', ')}`,
    );
  }

  return posts
    .filter((post) => post.dateISO <= today)
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

export const blogPosts: BlogPost[] = loadBlogPostsForLocale('ar');
export const frBlogPosts: BlogPost[] = loadBlogPostsForLocale('fr');

/**
 * Accessors are cached module-level exports — previously each call
 * synchronously re-read and re-parsed every Markdown file.
 */
export function getBlogPosts(): BlogPost[] {
  return blogPosts;
}

export function getFrBlogPosts(): BlogPost[] {
  return frBlogPosts;
}
