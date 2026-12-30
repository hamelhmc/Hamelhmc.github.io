import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const home = 'https://hamelhmc.github.io/';
const origin = new URL(home).origin;
const project = `${home}proyectos/yourplace/`;
const owner = 'Hamilton Mercado Cuellar';
const email = 'hamiltonmercadocuellar@gmail.com';
const cv = `${home}assets/HAMILTON_MERCADO_CUELLAR_CV.pdf`;

function local(url) {
  const file = new URL(url, home);
  assert.equal(file.origin, origin, 'Se esperaba un recurso local');
  const bytes = readFileSync(`dist${file.pathname}`);
  assert.ok(bytes.length, `Archivo vacío en ${file.pathname}`);
  return bytes;
}

const pages = new Map([home, project].map(url => [url, local(`${url}index.html`).toString()]));
const titles = new Set();
const descriptions = new Set();

// El HTML estático de Astro usa atributos entre comillas o vacíos, por ejemplo alt.
function tags(html, tag) {
  return [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))].map(([markup]) =>
    Object.fromEntries([...markup.matchAll(/\s([\w:-]+)(?:=(["'])(.*?)\2)?/g)].map(([, key, , value]) => [key, value ?? '']))
  );
}

function checkLinks(html, url) {
  const links = tags(html, 'a').map(({ href }) => {
    assert.ok(href && href !== '#', `Enlace vacío en ${url}`);
    const link = new URL(href, url);
    if (link.protocol === 'mailto:') {
      assert.ok(link.href === `mailto:${email}`, 'Correo no autorizado');
    } else {
      assert.equal(link.protocol, 'https:', 'Se esperaba un enlace HTTPS');
    }
    if (link.origin === origin) {
      const target = new URL(link.pathname, home).href;
      const page = pages.get(target);
      if (!page) local(target);
      if (link.hash && page) {
        const id = decodeURIComponent(link.hash.slice(1));
        assert.ok(page.includes(` id="${id}"`), `Ancla sin destino en ${link.href}`);
      }
    }
    return link.href;
  });
  const other = url === home ? project : home;
  assert.ok(links.some(link => link.split('#')[0] === other), `Falta enlace a ${other}`);
  if (url === home) {
    assert.ok(links.includes(`mailto:${email}`), 'Falta el contacto profesional');
    assert.ok(links.includes(cv), 'Falta el enlace al CV');
    assert.equal(local(cv).toString('ascii', 0, 5), '%PDF-');
  }
  const images = tags(html, 'img');
  assert.ok(images.some(img => img.alt?.trim()), `Falta una imagen con texto alternativo en ${url}`);
  for (const img of images) {
    assert.ok(img.src && img.width > 0 && img.height > 0 && 'alt' in img, 'Imagen sin origen, tamaño o texto alternativo');
    local(new URL(img.src, url));
    for (const variant of img.srcset?.split(',') ?? []) local(new URL(variant.trim().split(/\s+/)[0], url));
  }
  return links;
}

function checkSchema(html, url, title, links) {
  const scripts = html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  const documents = [...scripts].flatMap(([, body]) => JSON.parse(body));
  const graph = documents.flatMap(node => node['@graph'] ?? node);
  const contact = /"(?:telephone|phone|email|contactPoint)"\s*:|(?:mailto|tel):|[\w.+-]+@[\w.-]+\./i;
  assert.ok(!contact.test(JSON.stringify(documents)), 'El JSON-LD contiene datos de contacto');
  if (url === home) {
    const person = graph.find(node => node['@type'] === 'ProfilePage')?.mainEntity;
    assert.equal(person?.['@type'], 'Person');
    assert.equal(person.name, owner);
    assert.ok(person.jobTitle?.trim() && title.includes(person.jobTitle), 'El cargo no coincide con el título');
    assert.ok(person.knowsLanguage?.length, 'Faltan los idiomas');
    assert.ok(person.knowsAbout?.length, 'Faltan las competencias');
    assert.ok(Array.isArray(person.image) && new Set(person.image).size === 3 && person.image.length === 3,
      'Person debe tener tres imágenes distintas');
    for (const image of person.image) local(new URL(image));
    const profiles = person.sameAs.map(value => new URL(value).hostname.replace(/^www\./, ''));
    for (const host of ['github.com', 'getmanfred.com', 'linkedin.com']) {
      assert.ok(profiles.includes(host), `Falta ${host} en sameAs`);
    }
  } else {
    const source = graph.find(node => node['@type'] === 'SoftwareSourceCode');
    assert.ok(source?.name?.includes('YourPlace') && links.includes(source.codeRepository), 'Revisa el código fuente de YourPlace');
    local(source.image);
    assert.equal(graph.find(node => node['@type'] === 'WebPage')?.primaryImageOfPage.contentUrl, source.image);
    const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement;
    assert.ok(crumbs?.length >= 2 && crumbs.every((item, index) => item.name && item.position === index + 1), 'Migas de pan incompletas');
  }
}

for (const [url, html] of pages) {
  assert.match(tags(html, 'html')[0].lang, /^es(-|$)/i);
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.equal(headings.length, 1, `Se espera un único H1 en ${url}`);
  const subject = url === home ? owner : 'YourPlace';
  assert.ok(headings[0][1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').includes(subject));
  assert.deepEqual(tags(html, 'link').filter(l => l.rel === 'canonical').map(l => l.href), [url]);
  const metas = tags(html, 'meta');
  if (url === home) {
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    const verification = tags(head, 'meta').filter(m => m.name === 'google-site-verification');
    assert.equal(verification.length, 1, 'Revisa la etiqueta de Google Search Console en la portada');
    assert.ok(verification[0].content?.trim(), 'Falta el identificador de verificación de Google');
  }
  function meta(key) {
    const values = metas.filter(m => (m.property ?? m.name) === key);
    assert.ok(values.length === 1 && values[0].content?.trim(), `Revisa ${key} en ${url}`);
    return values[0].content;
  }
  assert.match(meta('robots'), /\bmax-image-preview:large\b/i);
  assert.ok(!metas.some(m => /^(robots|googlebot|bingbot)$/i.test(m.name) && /\b(noindex|none)\b/i.test(m.content)));
  const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
  assert.ok(title?.includes(subject), `Revisa el título de ${url}`);
  titles.add(title);
  descriptions.add(meta('description'));
  assert.equal(meta('og:url'), url);
  assert.equal(meta('twitter:card'), 'summary_large_image');
  const image = new URL(url === home ? '/og-image.png' : '/og-yourplace.png', home).href;
  for (const key of ['og', 'twitter']) {
    assert.equal(meta(`${key}:title`), title);
    assert.equal(meta(`${key}:description`), meta('description'));
    assert.equal(meta(`${key}:image`), image);
    meta(`${key}:image:alt`);
  }
  const png = local(image);
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  assert.deepEqual([meta('og:image:width'), meta('og:image:height')], ['1200', '630']);

  const privateData = /\b(?:careerPreferences|contactMails|phoneNumbers|desiredJobDescription)\b|\btel:|\b[\w.+-]+@[\w.-]+\.[a-z]+|\b[6789](?:[ .-]?\d){8}\b/i;
  assert.ok(!privateData.test(html.replaceAll(email, '')), 'La página podría incluir datos privados de Manfred');
  checkSchema(html, url, title, checkLinks(html, url));
}
assert.equal(titles.size, pages.size, 'Títulos duplicados');
assert.equal(descriptions.size, pages.size, 'Descripciones duplicadas');
const manifest = JSON.parse(local('/site.webmanifest'));
assert.ok(titles.has(manifest.name) && descriptions.has(manifest.description));
for (const icon of manifest.icons) local(icon.src);
const missing = local('/404.html').toString();
assert.ok(tags(missing, 'meta').some(m => m.name === 'robots' && m.content === 'noindex'));
assert.ok(!tags(missing, 'link').some(l => l.rel === 'canonical'));
assert.ok(!readdirSync('dist', { recursive: true }).some(file => /(^|[\\/])MAC\.json$/i.test(file)), 'El MAC no debe publicarse');

const robots = local('/robots.txt').toString();
assert.match(robots, /^User-agent:\s*\*\s*$/im);
assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/im);
const sitemap = robots.match(/^Sitemap:\s*(https:\/\/\S+)/im)?.[1];
assert.ok(sitemap, 'robots.txt debe enlazar el sitemap');
const locations = xml => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(([, url]) => url);
const xml = local(sitemap).toString();
const urls = xml.includes('<sitemapindex') ? locations(xml).flatMap(url => locations(local(url).toString())) : locations(xml);
assert.deepEqual(urls.sort(), [...pages.keys()].sort(), 'El sitemap debe contener las dos URL canónicas');
console.log('Perfil y proyecto verificados. SEO, enlaces, recursos, privacidad y sitemap correctos.');
