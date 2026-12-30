import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const home = 'https://hamelhmc.github.io/';
const origin = new URL(home).origin;
const name = 'Hamilton Mercado Cuellar';
const role = 'Senior Frontend Engineer';
const html = readFileSync('dist/index.html', 'utf8');
const readLocal = (url) => {
  const file = new URL(url, home);
  assert.equal(file.origin, origin, 'El recurso debe ser local');
  return readFileSync(`dist${file.pathname}`);
};

// Astro emite atributos entre comillas. Su orden puede cambiar entre builds.
const tags = (tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))].map(([markup]) =>
  Object.fromEntries([...markup.matchAll(/([\w:-]+)=(["'])(.*?)\2/g)].map(([, key, , value]) => [key, value]))
);
const meta = (key) => tags('meta').find((m) => (m.property ?? m.name) === key)?.content;
const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
assert.equal(headings.length, 1, 'Se espera un único H1');
assert.ok(headings[0][1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').includes(name), 'Falta el nombre en el H1');
const title = html.match(/<title>(.*?)<\/title>/i)?.[1];
assert.ok(title?.includes(name) && title.includes(role), 'El título debe incluir el nombre y el puesto');
assert.match(tags('html')[0].lang, /^es(-|$)/i);
assert.match(meta('description'), /\bVue\b/);
assert.deepEqual(tags('link').filter((l) => l.rel === 'canonical').map((l) => l.href), [home]);
assert.equal(meta('og:url'), home);
const image = `${home}og-image.png`;
assert.equal(meta('og:image'), image);
assert.equal(meta('twitter:image'), image);
const png = readLocal(image);
assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);

const scripts = html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
const documents = [...scripts].flatMap(([, body]) => JSON.parse(body));
const nodes = documents.flatMap((node) => node['@graph'] ?? node);
const page = nodes.find((node) => node['@type'] === 'ProfilePage');
assert.ok(page?.mainEntity, 'Falta la entidad principal de ProfilePage');
const entity = page.mainEntity;
const person = entity['@type'] ? entity : nodes.find((n) => n['@id'] && n['@id'] === (entity['@id'] ?? entity));
assert.equal(person?.['@type'], 'Person');
assert.equal(person.name, name);
assert.equal(person.jobTitle, role);
assert.ok(Array.isArray(person.sameAs), 'Falta la lista de perfiles sameAs');
const profiles = person.sameAs.map((url) => new URL(url).hostname.replace(/^www\./, ''));
for (const host of ['github.com', 'getmanfred.com', 'linkedin.com']) {
  assert.ok(profiles.includes(host), `Falta ${host} en sameAs`);
}
const contact = /"(?:telephone|phone|phoneNumbers|email|contactMails)"\s*:|(?:mailto|tel):|[\w.+-]+@[\w.-]+\./i;
assert.ok(!contact.test(JSON.stringify(documents)), 'El JSON-LD contiene datos de contacto');

const ids = new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map(([, id]) => id));
const links = tags('a').filter((a) => a.href).map((a) => new URL(a.href, home));
for (const url of links) {
  if (url.hash && url.href.split('#')[0] === home) {
    assert.ok(ids.has(decodeURIComponent(url.hash.slice(1))), `Ancla sin destino: ${url.hash}`);
  }
}
const pdf = links.find((url) => url.origin === origin && /\.pdf$/i.test(url.pathname));
assert.ok(pdf, 'Falta el enlace al CV local');
assert.equal(readLocal(pdf).toString('ascii', 0, 5), '%PDF-');

const robots = readLocal('/robots.txt').toString();
assert.match(robots, /^User-agent:\s*\*\s*$/im);
assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/im);
const sitemap = robots.match(/^Sitemap:\s*(https:\/\/\S+)/im)?.[1];
assert.ok(sitemap, 'robots.txt debe enlazar el sitemap');
const locations = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(([, url]) => url);
const xml = readLocal(sitemap).toString();
const pages = xml.includes('<sitemapindex') ? locations(xml).flatMap((url) => locations(readLocal(url).toString())) : locations(xml);
assert.ok(pages.includes(home), 'El sitemap debe contener la URL canónica');
console.log('SEO, datos estructurados, enlaces internos y archivos del portfolio verificados.');
