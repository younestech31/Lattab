import RootLayout, { metadata, viewport } from '@/components/RootLayout';

export { metadata, viewport };

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return <RootLayout lang="fr">{children}</RootLayout>;
}
