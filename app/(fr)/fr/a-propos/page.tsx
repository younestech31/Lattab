import { Metadata } from 'next';
import AboutView from '@/components/AboutView';
import { OFFICE_INFO } from '@/lib/config';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';

export const revalidate = 86400; // 24h ISR

export async function generateMetadata(): Promise<Metadata> {
  const desc = `Parcours et compétences de ${OFFICE_INFO.officeNameShort.fr}, notaire agréé près le ${OFFICE_INFO.tribunal.fr} depuis 2008. Titulaire d'un magister en droit privé.`;

  return buildLocaleMetadata({
    lang: 'fr',
    arPath: '/a-propos',
    frPath: '/fr/a-propos',
    title: `À propos — ${OFFICE_INFO.officeNameShort.fr} | Notaire à Oran`,
    description: desc,
    alternateLocale: 'ar_DZ',
    imageAlt: 'Office Notarial - Oran',
  });
}

export default function FrenchAboutPage() {
  return <AboutView lang="fr" />;
}
