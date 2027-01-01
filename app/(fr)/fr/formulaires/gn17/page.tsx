import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN17FormFiller from '@/components/forms/gn17/GN17FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'fr',
  arPath: '/formulaires/gn17',
  frPath: '/fr/formulaires/gn17',
  title: 'Formulaire Série G N° 17 — Déclaration de Plus-Value Immobilière',
  description: 'Remplissage et génération du formulaire officiel DGI Série G N° 17 : déclaration de la plus-value de cession d\'immeubles, calcul de l\'abattement pour durée de détention et liquidation de l\'impôt à 15% (Art. 80 bis du CIDTA).',
  ogTitle: 'Formulaire Série G N° 17 — Plus-Value Immobilière | Office Notarial Oran',
  ogDescription: 'Imprimé officiel DGI rempli et prêt pour impression et dépôt légal auprès de la recette des impôts.',
  twitterDescription: 'Imprimé officiel DGI rempli et prêt pour impression et dépôt légal auprès de la recette des impôts.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'Formulaire Série G N° 17 — Plus-Value Immobilière',
});

export default function GN17PageFR() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'fr',
    slug: 'gn17',
    name: 'Formulaire Série G N° 17 — Déclaration de Plus-Value Immobilière',
    description: 'Outil de remplissage du formulaire officiel Série G N° 17 pour la liquidation de l\'IRG/Plus-value immobilière et la génération d\'un fichier PDF conforme au gabarit officiel.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="fr"
        eyebrow="Direction Générale des Impôts — Série G N° 17"
        badgeText="Délai légal : 30 jours"
        title="Déclaration de Plus-Value sur Cession d'Immeubles"
        description="Formulaire officiel pour la liquidation de l'IRG/Plus-value au taux légal de 15%, avec calcul de l'abattement pour durée de détention et abattement spécial pour logement unique, prêt pour dépôt légal."
        breadcrumbs={[
          { name: 'Accueil', href: '/fr' },
          { name: 'Formulaires officiels', href: '/fr/formulaires' },
          { name: 'Série G N° 17' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              Chargement du formulaire Série G N° 17...
            </div>
          }
        >
          <GN17FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
