import 'server-only';
import { readFile, stat } from 'fs/promises';
import path from 'path';
import { parseMarkdown, stripFrontmatterAndLeadingH1 } from '@/lib/utils/parseMarkdown';

export interface RenderedBlogPost {
  html: string;
  wordCount: number;
}

interface CacheEntry {
  mtimeMs: number;
  size: number;
  rendered: RenderedBlogPost;
}

const cache = new Map<string, CacheEntry>();

/** Hard cap so the per-process cache can never grow without bound. */
const MAX_CACHE_ENTRIES = 200;

function cacheSet(key: string, entry: CacheEntry): void {
  if (cache.size >= MAX_CACHE_ENTRIES && !cache.has(key)) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, entry);
}

/**
 * Render a blog article's Markdown to sanitized HTML, memoized per file
 * version (mtime + size). Pages keep a short ISR window, so a legal
 * correction is picked up within a minute without re-parsing the whole
 * unified/remark/rehype pipeline on every request. The slug is validated
 * by callers against the article registry (and `dynamicParams = false`),
 * and re-checked here against path traversal.
 */
export async function getRenderedBlogPost(
  lang: 'ar' | 'fr',
  slug: string,
): Promise<RenderedBlogPost | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;

  const filePath = path.join(
    process.cwd(),
    'content',
    'blog',
    ...(lang === 'fr' ? ['fr'] : []),
    `${slug}.md`,
  );

  let stats;
  try {
    stats = await stat(filePath);
  } catch {
    return null;
  }

  const cached = cache.get(filePath);
  if (cached && cached.mtimeMs === stats.mtimeMs && cached.size === stats.size) {
    return cached.rendered;
  }

  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch {
    return null;
  }

  const html = await parseMarkdown(content);
  const cleanContent = stripFrontmatterAndLeadingH1(content);
  const wordCount = Math.round(
    cleanContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').length,
  );

  const rendered = { html, wordCount };
  cacheSet(filePath, { mtimeMs: stats.mtimeMs, size: stats.size, rendered });
  return rendered;
}
