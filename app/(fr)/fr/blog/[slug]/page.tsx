import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { frBlogPosts } from '@/lib/data/blog';
import { getRenderedBlogPost } from '@/lib/data/blogContent';
import { buildBlogMetadata, resolveLegacyBlogRedirect, counterpartBlogSlug } from '@/lib/seo/blogMetadata';
import { getRelatedPostsByCluster, CLUSTER_NAMES, SLUG_TO_CLUSTER } from '@/lib/data/clusters';
import BlogPostView from '@/components/blog/BlogPostView';

// Content is served from an mtime-validated in-memory cache (see
// lib/data/blogContent.ts), so legal corrections appear within a minute
// without re-parsing Markdown on every request (previously revalidate=0).
export const revalidate = 60;
export const dynamicParams = false;

export async function generateStaticParams() {
  return frBlogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const legacy = resolveLegacyBlogRedirect('fr', slug);
  if (legacy) redirect(legacy);

  const post = frBlogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  return buildBlogMetadata('fr', post);
}

export default async function FrenchBlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const legacy = resolveLegacyBlogRedirect('fr', slug);
  if (legacy) redirect(legacy);

  const post = frBlogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  const rendered = await getRenderedBlogPost('fr', slug);
  if (!rendered) notFound();

  const relatedPosts = getRelatedPostsByCluster(slug, 'fr', 3);
  const clusterKey = SLUG_TO_CLUSTER[slug] || 'immobilier';

  return (
    <BlogPostView
      lang="fr"
      post={post}
      counterpartSlug={counterpartBlogSlug('fr', post)}
      html={rendered.html}
      wordCount={rendered.wordCount}
      relatedPosts={relatedPosts}
      clusterHeading={CLUSTER_NAMES.fr[clusterKey]}
    />
  );
}
