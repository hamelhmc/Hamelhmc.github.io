import test from 'node:test';
import assert from 'node:assert/strict';
import { publicProfile } from '../src/data/manfred.ts';

// Datos sintéticos. No hace falta copiar CV/MAC.json al repositorio para probar el importador.
function fixture() {
  return {
    aboutMe: {
      profile: {
        name: 'Hamilton', surnames: 'Mercado Cuellar',
        title: 'Frontend Engineer | Nuxt.js · NodeJS | Rendimiento | banca',
        description: 'Desarrollo aplicaciones para la web. Trabajo en equipo.\n\nReviso el código.',
        location: { municipality: 'La Coruña', region: 'Galicia', notes: 'NO_PUBLICAR' },
      },
      relevantLinks: [{ type: 'github', URL: 'https://github.com/Hamelhmc?secret=NO_PUBLICAR' }],
    },
    experience: {
      jobs: [{
        organization: { name: 'Ejemplo' },
        roles: [{ name: 'Developer', startDate: '2021-01-01', competences: [{ name: 'NodeJS' }] }],
      }],
    },
    knowledge: {},
    careerPreferences: {
      contact: {
        contactMails: ['privado@example.org'], phoneNumbers: ['600000000'],
        publicProfiles: [{ type: 'linkedin', URL: 'https://linkedin.com/in/hamelhmc' }],
      },
      status: 'NO_PUBLICAR',
    },
    manfredSpecificData: { mainStackTechs: [{ name: 'Nuxt' }], desiredJobDescription: 'NO_PUBLICAR' },
  };
}

test('el titular, la descripción y las tecnologías se actualizan con el perfil', () => {
  const mac = fixture();
  const result = publicProfile(mac);
  assert.deepEqual(result.stack, ['Nuxt', 'Node.js']);
  assert.equal(result.intro, 'Desarrollo aplicaciones para la web.');
  assert.deepEqual(result.about, ['Trabajo en equipo.', 'Reviso el código.']);
  assert.deepEqual(result.current.tools, ['Node.js']);
  assert.ok(result.description.includes('A Coruña') && result.description.includes('banca'));
  mac.aboutMe.profile.title = 'Web Developer | Angular · TypeScript';
  const next = publicProfile(mac);
  assert.ok(next.title.includes('Web Developer') && next.title.includes('Angular'));
  assert.ok(next.description.includes('TypeScript') && !next.description.includes('banca'));
});

test('excluye las preferencias, el teléfono y otras direcciones de correo', () => {
  const result = publicProfile(fixture());
  assert.doesNotMatch(JSON.stringify(result), /NO_PUBLICAR|privado@example|600000000/);
  assert.equal(result.links.GitHub, 'https://github.com/hamelhmc');
  assert.equal(result.links.LinkedIn, 'https://www.linkedin.com/in/hamelhmc/');
});

test('descarta enlaces con dominios, protocolos y rutas no válidos', () => {
  for (const URL of ['https://github.com.example.org/user', 'https://user@github.com/user',
    'http://github.com/user', 'https://github.com/user/repo', 'javascript:void(0)']) {
    const mac = fixture();
    mac.aboutMe.relevantLinks[0].URL = URL;
    assert.equal(publicProfile(mac).links.GitHub, undefined);
  }
});

test('detiene la publicación si faltan datos o se recibe otro perfil', () => {
  const mac = fixture();
  mac.aboutMe.profile.name = 'Otra persona';
  assert.throws(() => publicProfile(mac), /identidad/);
  mac.aboutMe.profile.name = 'Hamilton';
  mac.experience.jobs[0].organization.name = '';
  assert.throws(() => publicProfile(mac), /puesto/);
  mac.experience.jobs = [];
  assert.throws(() => publicProfile(mac), /esenciales/);
});

test('rechaza contactos y cifras sensibles en los textos sin imprimirlos en el error', () => {
  for (const text of ['+34 600 00 00 00', 'privado@example.org', 'https://example.org', '15 %', '8 personas']) {
    const mac = fixture();
    mac.experience.jobs[0].roles[0].challenges = [{ description: 'Texto ' + text }];
    assert.throws(() => publicProfile(mac), { message: 'Revisa los textos profesionales de Manfred antes de publicarlos.' });
  }
});

test('solo incorpora las competencias y el vídeo del proyecto público identificado', () => {
  const mac = fixture();
  const project = {
    type: 'openSource', details: { name: 'YourPlace', description: 'NO_PUBLICAR https://youtu.be/123456789ab' },
    roles: [{ startDate: '2021-01-01', competences: [{ name: 'NodeJS' }] }],
  };
  mac.experience.projects = [project];
  const result = publicProfile(mac).project;
  assert.equal(result.video, 'https://youtu.be/123456789ab');
  assert.deepEqual(result.tools, ['Node.js']);
  assert.doesNotMatch(JSON.stringify(result), /NO_PUBLICAR/);
  project.type = 'private';
  assert.equal(publicProfile(mac).project.video, undefined);
});
