import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN31FormFiller from '@/components/forms/gn31/GN31FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'fr',
  arPath: '/formulaires/gn31',
  frPath: '/fr/formulaires/gn31',
  title: 'Formulaire Série G N° 31 — Déclaration de la Taxe Foncière',
  description: 'Remplissage et génération du formulaire officiel DGI Série G N° 31 : déclaration de la taxe foncière sur les propriétés bâties et non bâties (Articles 261-r et 261-s du CIDTA).',
  ogTitle: 'Formulaire Série G N° 31 — Taxe Foncière | Office Notarial Oran',
  ogDescription: 'Imprimé officiel DGI rempli et prêt pour impression et dépôt auprès des services fiscaux compétents.',
  twitterDescription: 'Imprimé officiel DGI rempli et prêt pour impression et dépôt auprès des services fiscaux compétents.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'Formulaire Série G N° 31 — Taxe Foncière',
});

export default function GN31PageFR() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'fr',
    slug: 'gn31',
    name: 'Formulaire Série G N° 31 — Déclaration de la Taxe Foncière',
    description: 'Outil de remplissage du formulaire officiel Série G N° 31 pour la déclaration de la taxe foncière sur les propriétés bâties et non bâties et la génération d\'un fichier PDF conforme au gabarit officiel.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="fr"
        eyebrow="Direction Générale des Impôts — Série G N° 31"
        badgeText="Annuelle / Changement"
        title="Déclaration de la Taxe Foncière sur les Propriétés Bâties et Non Bâties"
        description="Formulaire officiel pour la souscription de la taxe foncière conformément aux Articles 261-r et 261-s du CIDTA, avec génération du fichier PDF officiel conforme pour dépôt légal."
        breadcrumbs={[
          { name: 'Accueil', href: '/fr' },
          { name: 'Formulaires officiels', href: '/fr/formulaires' },
          { name: 'Série G N° 31' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              Chargement du formulaire Série G N° 31...
            </div>
          }
        >
          <GN31FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
