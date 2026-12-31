import { SITE_URL, OFFICE_INFO, GOOGLE_MAPS_URL } from '@/lib/config';

/**
 * GovernmentService JSON-LD for an official tax-form page.
 * The provider block was previously copy-pasted into all 8 GN page files;
 * only `name`/`description`/`slug` differ per form.
 */
export function buildOfficialFormSchema(options: {
  lang: 'ar' | 'fr';
  slug: string;
  name: string;
  description: string;
}): Record<string, unknown> {
  const { lang, slug, name, description } = options;
  const prefix = lang === 'fr' ? '/fr' : '';
  const officeName = OFFICE_INFO.officeNameLong[lang];

  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    '@id': `${SITE_URL}/#notary-office`,
    name,
    url: `${SITE_URL}${prefix}/formulaires/${slug}`,
    description,
    provider: {
      '@type': 'GovernmentService',
      '@id': `${SITE_URL}/#notary-office`,
      name: officeName,
      legalName: officeName,
      address: {
        '@type': 'PostalAddress',
        streetAddress: OFFICE_INFO.address.street[lang],
        addressLocality: OFFICE_INFO.address.city[lang],
        addressRegion: 'وهران',
        postalCode: OFFICE_INFO.address.postalCode,
        addressCountry: OFFICE_INFO.address.country,
      },
      // Office coordinates (same point embedded in the Google Map on the contact page).
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 35.7277124,
        longitude: -0.5931358,
      },
      hasMap: GOOGLE_MAPS_URL,
      areaServed: { '@type': 'AdministrativeArea', name: 'Oran' },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '08:30',
          closes: '12:00',
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '13:30',
          closes: '16:00',
        },
      ],
    },
  };
}
