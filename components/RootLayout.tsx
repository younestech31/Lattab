import NextTopLoader from 'nextjs-toploader';
import { LanguageProvider } from '@/lib/i18n';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/app/globals.css';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AnalyticsWrapper } from '@/components/AnalyticsWrapper';
import CookieBanner from '@/components/CookieBanner';
import { SITE_URL, OFFICE_INFO } from '@/lib/config';
import type { Viewport } from 'next';
import { SPECULATION_RULES } from '@/lib/seo/speculationRules';

// Self-hosted from public/fonts (avoids build-time Google Fonts dependency)
const cairo = localFont({
  src: '../public/fonts/Cairo-Regular.ttf',
  variable: '--font-cairo',
  display: 'swap',
  preload: true,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#059669',
  colorScheme: 'light',
};

/**
 * alternates (hreflang) must never be set at the layout level — it applies to all child routes and produces duplicate tags.
 * Define alternates only in leaf page.tsx files.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'الأستاذ لعطب محمد — موثق بوهران',
    template: '%s',
  },
  description: `مكتب ${OFFICE_INFO.notaryName.ar}، موثق معتمد لدى ${OFFICE_INFO.tribunal.ar} — للإعلام والتوثيق الرسمي للعقود العقارية والتجارية والأحوال الشخصية وفق القانون الجزائري، مع حاسبة الأسعار المرجعية 2026.`,
  authors: [{ name: `${OFFICE_INFO.notaryName.ar} - موثق بوهران`, url: `${SITE_URL}/a-propos` }],
  creator: `${OFFICE_INFO.notaryName.ar} - موثق بوهران`,
  publisher: `${OFFICE_INFO.notaryName.ar} - موثق بوهران`,
  category: 'legal services',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    locale: 'ar_DZ',
    alternateLocale: ['fr_DZ'],
    url: SITE_URL,
    siteName: `${OFFICE_INFO.notaryName.ar} — موثق بوهران`,
    title: `${OFFICE_INFO.notaryName.ar} — موثق بوهران`,
    description: `مكتب ${OFFICE_INFO.notaryName.ar}، موثق معتمد لدى ${OFFICE_INFO.tribunal.ar} — للإعلام والتوثيق الرسمي للعقود وفق أحكام القانون الجزائري.`,
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `${OFFICE_INFO.notaryName.ar} — موثق بوهران`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${OFFICE_INFO.notaryName.ar} — موثق بوهران`,
    description: `مكتب ${OFFICE_INFO.notaryName.ar}، موثق معتمد لدى ${OFFICE_INFO.tribunal.ar} — للإعلام والتوثيق الرسمي للعقود وفق أحكام القانون الجزائري.`,
    images: [`${SITE_URL}/og-image.jpg`],
  },
  verification: {
    google: 'bb0bdf3d32a68c3f',
  },
};

/**
 * Shared root layout for both AR and FR route groups. Locale is supplied by
 * the route group (not from request headers) so public pages remain static/ISR
 * and can be shared-cached.
 */
export default function RootLayout({
  children,
  lang,
}: {
  children: React.ReactNode;
  lang: 'ar' | 'fr';
}) {
  const isArabic = lang === 'ar';

  return (
    <html lang={isArabic ? 'ar-DZ' : 'fr-DZ'} dir={isArabic ? 'rtl' : 'ltr'} className={cairo.variable}>
      {/* eslint-disable-next-line @next/next/no-head-element -- App Router root layout needs <head> for preload/speculation rules */}
      <head>
        {/* Favicon + PWA icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        {/* Preload the header/hero brand image (LCP candidate) */}
        <link rel="preload" as="image" href="/logo-small.webp" fetchPriority="high" />
        {/* Speculation rules for top internal paths (hash-allowlisted in CSP) */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        {/* next/font/google self-hosts Cairo at build time — no runtime Google Fonts connection occurs */}
      </head>
      <body className={`${cairo.className} font-cairo`} suppressHydrationWarning>
        <LanguageProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 [html[dir=rtl]_&]:focus:right-4 [html[dir=rtl]_&]:focus:left-auto focus:z-[9999] focus:bg-emerald-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-bold"
          >
            تخطى إلى المحتوى الرئيسي / Passer au contenu principal
          </a>
          <NextTopLoader
            color="#059669"
            showSpinner={false}
            height={3}
          />
          <div className="no-print">
            <Header />
          </div>
          <FloatingWhatsApp />

          <main id="main-content" className="flex-grow flex flex-col">
            {children}
          </main>
          <div className="no-print">
            <Footer lang={lang} />
          </div>
          <AnalyticsWrapper />
          <CookieBanner />
        </LanguageProvider>
      </body>
    </html>
  );
}
