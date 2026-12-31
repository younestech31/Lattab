import { Metadata } from 'next';
import ServicesIndexView from '@/components/ServicesIndexView';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { assertDescriptionLength } from '@/lib/utils/metaValidation';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const desc = 'Guide des actes notariés à Oran : vente immobilière, constitution de sociétés, procurations, successions et hypothèques selon le droit algérien en vigueur.';
  assertDescriptionLength(desc, 'services-fr');

  return buildLocaleMetadata({
    lang: 'fr',
    arPath: '/services',
    frPath: '/fr/services',
    title: 'Services Notariaux — Office Notarial à Oran',
    description: desc,
    siteName: 'Office Notarial - Oran — Me Lattab Mohamed',
    alternateLocale: 'ar_DZ',
    imageAlt: 'Services Notariaux Office Notarial Oran',
    twitterImage: false,
  });
}

export default function FrenchServicesPage() {
  return <ServicesIndexView lang="fr" />;
}
