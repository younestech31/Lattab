import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN51FormFiller from '@/components/forms/gn51/GN51FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'fr',
  arPath: '/formulaires/gn51',
  frPath: '/fr/formulaires/gn51',
  title: 'Formulaire Série G N° 51 — Déclaration des Revenus de Location Immobilière',
  description: 'Remplissage et génération du formulaire officiel DGI Série G N° 51 : déclaration des revenus provenant de la location, à titre civil, de biens bâtis et non bâtis (IRG/Location: 7% habitation, 15% commercial) - Articles 42 et 104 du CIDTA.',
  ogTitle: 'Formulaire Série G N° 51 — IRG Location Immobilière | Office Notarial Oran',
  ogDescription: 'Imprimé officiel DGI tenant lieu de bordereau avis de versement rempli et prêt pour impression et dépôt légal auprès de la recette des impôts.',
  twitterDescription: 'Imprimé officiel DGI rempli et prêt pour impression et dépôt légal auprès de la recette des impôts.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'Formulaire Série G N° 51 — Revenus de Location Immobilière',
});

export default function GN51PageFR() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'fr',
    slug: 'gn51',
    name: 'Formulaire Série G N° 51 — Déclaration des Revenus de Location Immobilière',
    description: 'Outil de remplissage du formulaire officiel Série G N° 51 pour la liquidation de l\'IRG sur revenus de location et la génération d\'un fichier PDF conforme au gabarit officiel.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="fr"
        eyebrow="Direction Générale des Impôts — Série G N° 51"
        badgeText="Au plus tard le 20 du mois"
        title="Déclaration des Revenus de Location Immobilière"
        description="Imprimé officiel tenant lieu de bordereau avis de versement pour liquider l'IRG/Location (7% habitation, 15% commercial) et télécharger le PDF officiel conforme pour dépôt légal."
        breadcrumbs={[
          { name: 'Accueil', href: '/fr' },
          { name: 'Formulaires officiels', href: '/fr/formulaires' },
          { name: 'Série G N° 51' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              Chargement du formulaire Série G N° 51...
            </div>
          }
        >
          <GN51FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
