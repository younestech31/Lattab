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
    .filter((activity) => isNAEActivityIndexable(activity, "ar"))
    .map((activity) => ({ code: activity.code }));
}

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const activity = /^[0-9]{6}$/.test(code) ? getNAEActivityByCode(code) : undefined;

  if (!activity) return { robots: { index: false, follow: true } };

  const url = `${SITE_URL}/nae/${code}`;
  const arIndexable = isNAEActivityIndexable(activity, "ar");
  const frIndexable = isNAEActivityIndexable(activity, "fr");
  const languages: Record<string, string> = {};

  if (arIndexable) languages["ar-DZ"] = url;
  if (frIndexable) languages["fr-DZ"] = `${SITE_URL}/fr/nae/${code}`;
  if (arIndexable || frIndexable) {
    languages["x-default"] = arIndexable ? url : `${SITE_URL}/fr/nae/${code}`;
  }

  const title = getNAEActivityTitle(activity, "ar");
  const description = getNAEPageDescription(activity, "ar");

  return {
    title: { absolute: `${title} — النشاط الاقتصادي ${code} | الديوان العمومي للتوثيق` },
    description,
    alternates: { canonical: url, ...(Object.keys(languages).length ? { languages } : {}) },
    robots: { index: arIndexable, follow: true },
    openGraph: {
      title: `${title} — ${code}`,
      description,
      url,
      type: "article",
      locale: "ar_DZ",
      siteName: "الديوان العمومي للتوثيق — الأستاذ لعطب محمد",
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

export default async function NAEActivityPage({ params }: Props) {
  const { code } = await params;
  if (!/^[0-9]{6}$/.test(code)) notFound();

  const activity = getNAEActivityByCode(code);
  if (!activity) notFound();

  return <NAEActivityDetailPage lang="ar" activity={activity} />;
}
