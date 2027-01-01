import { Suspense } from 'react';
import { Metadata } from 'next';
import { buildLocaleMetadata } from '@/lib/seo/localeMetadata';
import { buildOfficialFormSchema } from '@/lib/seo/officialFormSchema';
import UnifiedPageHeader from '@/components/ui/UnifiedPageHeader';
import GN8FormFiller from '@/components/forms/gn8/GN8FormFiller';
import { JsonLdScript } from '@/components/schema';

export const metadata: Metadata = buildLocaleMetadata({
  lang: 'fr',
  arPath: '/formulaires/gn8',
  frPath: '/fr/formulaires/gn8',
  title: 'Formulaire Série G N° 08 — Déclaration d\'Existence (DGI Algérie)',
  description: 'Remplissage et génération du formulaire officiel DGI Série G N° 08 : déclaration d\'existence dans les 30 jours du début d\'activité (Art. 51 du CTCA et Art. 183 du CIDTA).',
  ogTitle: 'Formulaire Série G N° 08 — Déclaration d\'Existence | Office Notarial Oran',
  ogDescription: 'Imprimé officiel DGI 2024 rempli et prêt pour impression et dépôt avec la liste des pièces justificatives.',
  twitterDescription: 'Imprimé officiel DGI 2024 rempli et prêt pour impression et dépôt avec la liste des pièces justificatives.',
  siteName: 'الأستاذ لعطب محمد — موثق بوهران',
  imageAlt: 'Formulaire Série G N° 08 — Déclaration d\'Existence',
});

export default function GN8PageFR() {
  const serviceSchema = buildOfficialFormSchema({
    lang: 'fr',
    slug: 'gn8',
    name: 'Formulaire Série G N° 08 — Déclaration d\'Existence',
    description: 'Outil de remplissage du formulaire officiel Série G N° 08 pour la déclaration d\'existence auprès de l\'administration fiscale algérienne et génération d\'un fichier PDF conforme au modèle officiel.',
  });

  return (
    <div>
      <JsonLdScript schema={serviceSchema} />
      <UnifiedPageHeader
        lang="fr"
        eyebrow="Direction Générale des Impôts — Série G N° 08"
        badgeText="Délai légal : 30 jours"
        title="Déclaration d'existence (Série G N° 08)"
        description="Formulaire officiel obligatoire à souscrire auprès de l'inspection des impôts du lieu d'exercice dans les 30 jours du début d'activité (Art. 51 du CTCA et Art. 183 du CIDTA)."
        breadcrumbs={[
          { name: 'Accueil', href: '/fr' },
          { name: 'Formulaires officiels', href: '/fr/formulaires' },
          { name: 'Série G N° 08' },
        ]}
      />
      <main className="bg-gray-50 min-h-[60vh] pb-16">
        <Suspense
          fallback={
            <div className="container mx-auto px-4 py-16 text-center text-gray-500">
              Chargement du formulaire Série G N° 08...
            </div>
          }
        >
          <GN8FormFiller />
        </Suspense>
      </main>
    </div>
  );
}
