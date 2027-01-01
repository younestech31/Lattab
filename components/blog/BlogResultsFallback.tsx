import BlogPostGrid from '@/components/BlogPostGrid';
import type { BlogPost } from '@/lib/data/blog';

interface BlogResultsFallbackProps {
  posts: BlogPost[];
  lang: 'ar' | 'fr';
}

/**
 * Static, server-rendered post cards used while the client search boundary
 * hydrates. Keeping this fallback free of `useSearchParams` is important: it
 * makes the complete index crawlable without forcing the route to be dynamic.
 */
export default function BlogResultsFallback({ posts, lang }: BlogResultsFallbackProps) {
  const isFr = lang === 'fr';

  return (
    <main className="flex-grow py-12" dir={isFr ? 'ltr' : 'rtl'} lang={lang}>
      <div className="container mx-auto px-4 max-w-6xl">
        <section aria-label={isFr ? "Liste d'articles" : 'قائمة المقالات'}>
          <BlogPostGrid posts={posts} />
        </section>
      </div>
    </main>
  );
}
