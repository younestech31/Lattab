import { Metadata } from 'next';
import ContactPageView from '@/components/ContactPageView';
import { OFFICE_INFO } from '@/lib/config';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';

export const revalidate = 86400; // 24h ISR

export async function generateMetadata(): Promise<Metadata> {
  const title = `Coordonnées — Office notarial de Maître Lattab à Oran`;
  const desc = `Contactez l'office notarial à Oran (Akid Lotfi, près le ${OFFICE_INFO.tribunal.fr}) pour vos démarches et renseignements administratifs. Horaires d'ouverture et localisation.`;

  return buildLocaleMetadata({
    lang: 'fr',
    arPath: '/contact',
    frPath: '/fr/contact',
    title,
    description: desc,
    alternateLocale: 'ar_DZ',
    imageAlt: 'Office Notarial - Oran',
  });
}

export default function FrenchContactPage() {
  return <ContactPageView lang="fr" />;
}
