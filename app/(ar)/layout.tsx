import RootLayout, { metadata, viewport } from '@/components/RootLayout';

export { metadata, viewport };

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="ar">{children}</RootLayout>;
}
