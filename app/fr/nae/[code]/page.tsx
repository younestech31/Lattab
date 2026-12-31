import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/config";
import { getNAEActivities, getNAEActivityByCode } from "@/lib/nae/data";
import { NAEActivityDetailPage } from "@/lib/nae/presentation";
import { getNAEActivityTitle, getNAEPageDescription, isNAEActivityIndexable } from "@/lib/nae/seo";

export const revalidate = 604800;

// Pre-render every indexable activity in this language at build time;
// non-indexable codes still render on demand (ISR) with noindex metadata.
export function generateStaticParams() {
  return getNAEActivities()
    .filter((activity) => isNAEActivityIndexable(activity, "fr"))
    .map((activity) => ({ code: activity.code }));
}

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const activity = /^[0-9]{6}$/.test(code) ? getNAEActivityByCode(code) : undefined;

  if (!activity) return { robots: { index: false, follow: true } };

  const url = `${SITE_URL}/fr/nae/${code}`;
  const arIndexable = isNAEActivityIndexable(activity, "ar");
  const frIndexable = isNAEActivityIndexable(activity, "fr");
  const languages: Record<string, string> = {};

  if (arIndexable) languages["ar-DZ"] = `${SITE_URL}/nae/${code}`;
  if (frIndexable) languages["fr-DZ"] = url;
  if (arIndexable || frIndexable) {
    languages["x-default"] = arIndexable ? `${SITE_URL}/nae/${code}` : url;
  }

  const title = getNAEActivityTitle(activity, "fr");
  const description = getNAEPageDescription(activity, "fr");

  return {
    title: { absolute: `${title} — activité économique ${code} | Office notarial` },
    description,
    alternates: { canonical: url, ...(Object.keys(languages).length ? { languages } : {}) },
    robots: { index: isNAEActivityIndexable(activity, "fr"), follow: true },
    openGraph: {
      title: `${title} — ${code}`,
      description,
      url,
      type: "article",
      locale: "fr_DZ",
      siteName: "Office public de notariat — Maître Lattab Mohamed",
      images: [
        {
          url: `${SITE_URL}/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: `${title} — ${code}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${code}`,
      description,
      images: [`${SITE_URL}/og-image.jpg`],
    },
  };
}

export default async function FrenchNAEActivityPage({ params }: Props) {
  const { code } = await params;
  if (!/^[0-9]{6}$/.test(code)) notFound();

  const activity = getNAEActivityByCode(code);
  if (!activity) notFound();

  return <NAEActivityDetailPage lang="fr" activity={activity} />;
}
