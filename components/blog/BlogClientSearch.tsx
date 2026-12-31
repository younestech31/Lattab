'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BlogSearchInput from '@/components/BlogSearchInput';
import BlogPostGrid from '@/components/BlogPostGrid';
import type { BlogPost } from '@/lib/data/blog';

interface BlogClientProps {
  posts: BlogPost[];
  lang: 'ar' | 'fr';
}

function filterPosts(posts: BlogPost[], q: string): BlogPost[] {
  const query = q.toLowerCase();
  if (!query) return posts;
  return posts.filter(
    (p) =>
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query),
  );
}

/** Search box rendered inside the static page header; reads `?q=` on the client. */
export function BlogSearchBox() {
  const q = useSearchParams().get('q')?.trim() ?? '';
  return (
    <div className="max-w-lg mx-auto mt-2">
      <BlogSearchInput defaultValue={q} />
    </div>
  );
}

/** Filtered article list rendered below the static page header. */
export function BlogResults({ posts, lang }: BlogClientProps) {
  const isFr = lang === 'fr';
  const q = useSearchParams().get('q')?.trim() ?? '';
  const filteredPosts = filterPosts(posts, q);

  return (
    <main className="flex-grow py-12" dir={isFr ? 'ltr' : 'rtl'} lang={lang}>
      <div className="container mx-auto px-4 max-w-6xl">
        <section aria-label={isFr ? "Liste d'articles" : 'قائمة المقالات'} aria-live="polite" aria-busy={false}>
          {q && (
            <p className="text-gray-500 mb-8 font-medium">
              {isFr
                ? `${filteredPosts.length} résultat${filteredPosts.length > 1 ? 's' : ''} de recherche pour : `
                : `${filteredPosts.length} نتيجة بحث عن: `}
              <span className="text-gray-900">&quot;{q}&quot;</span>
            </p>
          )}

          {filteredPosts.length > 0 ? (
            <BlogPostGrid posts={filteredPosts} />
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-100 shadow-sm">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {isFr ? `Aucun résultat trouvé pour "${q}"` : `لا توجد نتائج لـ "${q}"`}
              </h3>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">
                {isFr
                  ? "Essayez d'utiliser d'autres mots-clés ou parcourez tous les articles disponibles."
                  : 'حاول استخدام كلمات مفتاحية مختلفة أو تصفح جميع المقالات المتاحة.'}
              </p>
              <Link
                href={isFr ? '/fr/blog' : '/blog'}
                className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors"
              >
                <span>{isFr ? '→ Afficher tous les articles' : '← عرض جميع المقالات'}</span>
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
