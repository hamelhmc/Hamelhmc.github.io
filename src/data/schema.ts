import { description, links, portrait, profile } from './profile';

export function profileSchema(home: URL) {
  const siteId = new URL('#website', home).href;
  const personId = new URL('#perfil', home).href;
  const schools = profile.studies.filter(study => study.studyType === 'officialDegree');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': siteId,
        name: profile.name,
        url: home.href,
        inLanguage: 'es-ES',
        author: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        url: home.href,
        name: `${profile.name} | ${profile.role}`,
        description,
        inLanguage: 'es-ES',
        isPartOf: { '@id': siteId },
        mainEntity: {
          '@type': 'Person',
          '@id': personId,
          name: profile.name,
          jobTitle: profile.role,
          description,
          url: home.href,
          image: new URL(portrait, home).href,
          sameAs: Object.values(links),
          knowsAbout: [...profile.stack, 'Server-side rendering', 'Rendimiento web'],
          homeLocation: { '@type': 'City', name: profile.city },
          alumniOf: schools.filter(s => s.institution?.name).map(s => ({
            '@type': 'EducationalOrganization', name: s.institution.name,
          })),
        },
      },
    ],
  };
}
