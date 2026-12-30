import { links, portrait, profile, project } from './profile';

export function profileSchema(home: URL, formats: string[]) {
  const siteId = new URL('#website', home).href;
  const personId = new URL('#perfil', home).href;
  const photos = [portrait, ...formats].map(src => new URL(src, home).href);
  const schools = profile.studies.filter(s => s.degreeAchieved && s.studyType === 'officialDegree');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': siteId, name: profile.name, url: home.href,
        inLanguage: 'es-ES', author: { '@id': personId },
      },
      {
        '@type': 'ProfilePage', '@id': new URL('#profile-page', home).href,
        url: home.href, name: profile.title, description: profile.description, inLanguage: 'es-ES',
        isPartOf: { '@id': siteId },
        primaryImageOfPage: { '@type': 'ImageObject', contentUrl: photos[0], width: 800, height: 800 },
        mainEntity: {
          '@type': 'Person', '@id': personId, name: profile.name,
          givenName: profile.firstName, familyName: profile.surnames,
          jobTitle: profile.role, description: profile.intro, url: home.href,
          image: photos, sameAs: Object.values(links), knowsAbout: profile.stack,
          knowsLanguage: profile.languages.map(lang => lang.fullName),
          worksFor: profile.current && { '@type': 'Organization', name: profile.current.company },
          homeLocation: {
            '@type': 'City', name: profile.city,
            containedInPlace: { '@type': 'AdministrativeArea', name: profile.region },
          },
          alumniOf: schools.filter(s => s.institution.name).map(s => ({
            '@type': 'EducationalOrganization', name: s.institution.name,
          })),
        },
      },
    ],
  };
}

export function projectSchema(home: URL, title: string, description: string, image: string) {
  const url = new URL(project.path, home).href;
  const source = url + '#codigo';
  const breadcrumbs = url + '#ruta';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', url, name: title, description, inLanguage: 'es-ES',
        isPartOf: { '@id': new URL('#website', home).href },
        mainEntity: { '@id': source }, breadcrumb: { '@id': breadcrumbs },
        primaryImageOfPage: { '@type': 'ImageObject', contentUrl: new URL(image, home).href },
      },
      {
        '@type': 'SoftwareSourceCode', '@id': source, name: project.name, url,
        description: project.summary, codeRepository: project.repository,
        programmingLanguage: 'JavaScript', keywords: project.tools, image: new URL(image, home).href,
        author: [
          { '@type': 'Person', '@id': new URL('#perfil', home).href, name: profile.name, url: home.href },
          { '@type': 'Person', name: project.coauthor },
        ],
      },
      {
        '@type': 'BreadcrumbList', '@id': breadcrumbs,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Portfolio', item: home.href },
          { '@type': 'ListItem', position: 2, name: project.name, item: url },
        ],
      },
    ],
  };
}
