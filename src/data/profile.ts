import type { Portafolio } from './model/manfred.interface';

const source = 'https://raw.githubusercontent.com/hamelhmc/manfred/main/CV/MAC.json';

async function readProfile() {
  const response = await fetch(source, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Manfred no disponible (HTTP ${response.status})`);

  const mac: Portafolio = await response.json();
  const person = mac.aboutMe?.profile;
  const role = person?.title?.split('|')[0].trim();
  if (!person?.name || !person.surnames || !role || !mac.experience?.jobs?.length) {
    throw new Error('Faltan los datos profesionales necesarios para generar el portfolio.');
  }
  // El MAC también contiene preferencias y datos de contacto privados.
  return {
    firstName: person.name,
    surnames: person.surnames,
    name: `${person.name} ${person.surnames}`,
    role,
    city: person.location.municipality.replace(/^La Coruña$/, 'A Coruña'),
    region: person.location.region,
    jobs: mac.experience.jobs,
    studies: mac.knowledge.studies ?? [],
    languages: mac.knowledge.languages ?? [],
    stack: (mac.manfredSpecificData.mainStackTechs ?? []).map(tech => ({ Vue: 'Vue.js 3', NodeJS: 'Node.js' }[tech.name] ?? tech.name)),
  };
}

export const profile = await readProfile();
export const links = {
  LinkedIn: 'https://www.linkedin.com/in/hamelhmc/',
  GitHub: 'https://github.com/hamelhmc',
  Manfred: 'https://www.getmanfred.com/perfil/hamel',
  X: 'https://twitter.com/HamelHMC',
};
export const portrait = '/assets/images/profile.jpg';
export const cv = '/assets/HAMILTON_MERCADO_CUELLAR_CV.pdf';
export const description = `${profile.name}, ${profile.role} en ${profile.city}. Vue.js 3, TypeScript y SSR con Node.js. Experiencia en eCommerce de alto tráfico y banca.`;
