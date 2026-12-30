import type { Portafolio, RelevantLink, Role } from './model/manfred.interface';

const approvedEmail = 'hamiltonmercadocuellar@gmail.com';
const aliases: Record<string, string> = {
  NodeJS: 'Node.js', 'Nuxt.js': 'Nuxt', 'Angular2+': 'Angular', SQLServer: 'SQL Server',
  '.Net Core': '.NET Core', Tailwind: 'Tailwind CSS',
};
const unique = (values: string[]) => [...new Set(values.filter(Boolean))];
const normalize = (tech: string) => Object.hasOwn(aliases, tech.trim()) ? aliases[tech.trim()] : tech.trim();
const techs = (list: { name: string }[] = []) => unique(list.map(item => normalize(item.name)));

// No se incluyen valores de los campos al informar de un dato sensible en los logs.
function publicText(text: string) {
  if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[ ().-]*){9,}|(?:https?:\/\/|mailto:|tel:)|\d\s*[%€]|\b\d+\s+(?:personas|desarrolladores|miembros)\b/i.test(text)) {
    throw new Error('Revisa los textos profesionales de Manfred antes de publicarlos.');
  }
  return text.trim();
}

function safeLink(value: string | undefined, hosts: string[], path: RegExp) {
  if (!value || !URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return;
  if (!hosts.includes(url.hostname.replace(/^www\./, '')) || !path.test(url.pathname)) return;
  return url;
}

function professionalLinks(list: RelevantLink[]) {
  const find = (type: string, hosts: string[], path: RegExp) =>
    list.filter(item => item.type === type).map(item => safeLink(item.URL, hosts, path)).find(Boolean);
  const linkedin = find('linkedin', ['linkedin.com'], /^\/in\/[\w-]+\/?$/);
  const github = find('github', ['github.com'], /^\/[\w-]+\/?$/);
  const x = find('twitter', ['twitter.com', 'x.com'], /^\/\w+\/?$/);
  return {
    ...(linkedin && { LinkedIn: 'https://www.linkedin.com' + linkedin.pathname.replace(/\/?$/, '/') }),
    ...(github && { GitHub: 'https://github.com' + github.pathname.toLowerCase() }),
    Manfred: 'https://www.getmanfred.com/perfil/hamel',
    ...(x && { X: x.origin + x.pathname }),
  };
}

function position(company: string, role: Role) {
  if (!company?.trim() || !role.name?.trim() || !role.startDate) {
    throw new Error('Faltan datos de un puesto en Manfred.');
  }
  const paragraphs = (role.challenges ?? []).flatMap(item =>
    item.description.split(/\n+/).map(line => publicText(line.replace(/^- /, '')))
  ).filter(Boolean);
  const last = paragraphs.at(-1);
  const fromText = last?.includes(' · ') && last.split(' · ').every(word => word.length <= 35);
  const tools = fromText ? paragraphs.pop()!.split(' · ').map(normalize) : techs(role.competences);
  return {
    company: publicText(company) === 'Bahia Software' ? 'Bahía Software' : company.trim(),
    title: publicText(role.name).split(/\s+\(|\s+\|/)[0],
    start: role.startDate, end: role.finishDate, paragraphs, tools,
  };
}

function featuredProject(mac: Portafolio) {
  // La ficha editorial y su URL siguen disponibles aunque el MAC deje de incluir el proyecto.
  const source = mac.experience.projects?.find(p =>
    p.type === 'openSource' && p.details.name.trim().toLowerCase() === 'yourplace');
  const role = source?.roles?.[0];
  const video = source?.details.description?.match(/https:\/\/youtu\.be\/[\w-]{11}\b/)?.[0];
  const tools = techs(role?.competences);
  const highlights = ['React', 'Node.js', 'Express'].filter(tool => tools.includes(tool));
  return {
    name: source?.details.name.trim() || 'YourPlace',
    path: '/proyectos/yourplace/',
    start: role?.startDate, end: role?.finishDate,
    tools, highlights,
    coauthor: 'Martín Sieiro Gutiérrez',
    video,
    repository: 'https://github.com/hamelhmc/YourplaceAPP',
    summary: 'Un portal de alquileres para buscar vivienda, guardar anuncios favoritos y concertar visitas con los propietarios.',
    alt: 'Resultados de búsqueda con fotos, ubicación y precio de cada vivienda en YourPlace',
  };
}

export function publicProfile(mac: Portafolio) {
  const person = mac.aboutMe?.profile;
  const [role, specialties, areas, sector] = publicText(person?.title ?? '').split('|').map(s => s.trim());
  const bio = (person?.description ?? '').split(/\n\s*\n/).map(publicText).filter(Boolean);
  if (!person?.name || !person.surnames || !role || !bio.length || !mac.experience?.jobs?.length) {
    throw new Error('Faltan datos profesionales esenciales en Manfred.');
  }
  const name = publicText([person.name, person.surnames].join(' '));
  if (name !== 'Hamilton Mercado Cuellar') throw new Error('Revisa la identidad del perfil.');
  const jobs = mac.experience.jobs.flatMap(job => job.roles.map(r => position(job.organization.name, r)))
    .sort((a, b) => b.start.localeCompare(a.start));
  const current = jobs.find(job => !job.end);
  const main = techs(mac.manfredSpecificData?.mainStackTechs);
  const focus = specialties?.split(/\s*[·,]\s*/).filter(Boolean).map(normalize) ?? [];
  const stack = unique([...focus, ...main.filter(t => t !== 'Vue' || !focus.some(f => /^Vue\b/i.test(f)))]);
  const headline = (focus.length ? focus : stack).slice(0, 5);
  const city = publicText(person.location.municipality).replace(/^La Coruña$/, 'A Coruña');
  const region = publicText(person.location.region);
  const description = [
    `${name}, ${role} en ${city}`,
    headline.length ? 'Desarrollo frontend con ' + new Intl.ListFormat('es').format(headline)
      + (sector ? ' para ' + sector : '') : sector || areas,
  ].filter(Boolean).join('. ') + '.';
  const skills = unique([...jobs.flatMap(j => j.tools), ...techs(mac.knowledge.hardSkills?.map(x => x.skill))]);
  const select = (pattern: RegExp) => skills.filter(t => !stack.includes(t) && pattern.test(t));
  const groups = [
    ['Tecnologías principales', stack.join(', ')],
    ['Especialidades', areas],
    ['Interfaz y estado', select(/^(Angular|RxJS|Web Components|Pinia|Vuex|Tailwind CSS|Sass|HTML5)$/).join(', ')],
    ['Pruebas y entrega', select(/^(Jest|Vitest|Vue Testing Library|Vite|Docker|GitLab CI\/CD|SonarQube)$/).join(', ')],
    ['API y datos', select(/^(GraphQL|REST|MongoDB|MySQL|SQL Server|Hasura)$/).join(', ')],
  ].filter(([, value]) => value);
  const firstSentence = bio[0].match(/^.{25,190}?[.!?](?=\s|$)/)?.[0];
  const intro = firstSentence || bio[0];
  const about = [bio[0].slice(intro.length).trim(), ...bio.slice(1)].filter(Boolean);
  const links = professionalLinks([
    ...mac.aboutMe.relevantLinks ?? [], ...mac.careerPreferences?.contact?.publicProfiles ?? [],
  ]);
  const email = mac.careerPreferences?.contact?.contactMails?.find(s => s.trim().toLowerCase() === approvedEmail);
  const studies = (mac.knowledge.studies ?? []).map(s => {
    const link = safeLink(s.institution?.URL, ['campusmvp.es'], /^\/certificados\/[\w/-]+$/);
    return {
      name: publicText(s.name).replace('Javascript', 'JavaScript'),
      studyType: s.studyType, degreeAchieved: s.degreeAchieved,
      startDate: s.startDate, finishDate: s.finishDate,
      institution: { name: publicText(s.institution?.name ?? ''), URL: link && link.origin + link.pathname },
    };
  });
  const languages = mac.knowledge.languages?.map(l => ({ fullName: publicText(l.fullName), level: publicText(l.level) })) ?? [];
  const project = featuredProject(mac);
  // Comprueba solo los datos ya seleccionados. Las preferencias y el teléfono no salen del MAC.
  for (const word of [...stack, ...skills, ...project.tools]) publicText(word);
  return {
    firstName: person.name, surnames: person.surnames, name, role, city, region, intro, about,
    stack, headline, groups, current, jobs, links, studies, languages, project,
    email: email?.trim().toLowerCase() ?? approvedEmail,
    title: [name, [role, headline[0]].filter(Boolean).join(' · ')].join(' | '),
    description,
  };
}
