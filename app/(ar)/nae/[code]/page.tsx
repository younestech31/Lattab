import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/config";
import { getNAEActivityByCode } from "@/lib/nae/data";
import { NAEActivityDetailPage } from "@/lib/nae/presentation";
import { getNAEPageTitle, getNAEPageDescription, isNAEActivityIndexable } from "@/lib/nae/seo";

// On-demand ISR: opt into ISR caching without pre-rendering ~3,712 NAE pages
// at build time. The first request for a code generates and caches the page.
export const revalidate = 3600;
export const dynamicParams = true;
export function generateStaticParams() {
  return [] as Array<{ code: string }>;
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

  const title = getNAEPageTitle(activity, "ar");
  const description = getNAEPageDescription(activity, "ar");

  return {
    title: { absolute: title },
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
