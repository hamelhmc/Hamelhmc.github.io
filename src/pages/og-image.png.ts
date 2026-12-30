import { createElement as h } from 'react';
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { profile, portrait } from '../data/profile';

export async function GET() {
  const fonts = 'node_modules/@fontsource/onest/files/onest-latin';
  const [regular, bold, photo] = await Promise.all([
    readFile(`${fonts}-400-normal.woff`),
    readFile(`${fonts}-800-normal.woff`),
    readFile(`public${portrait}`),
  ]);

  const card = h('div', {
    style: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      width: '100%', height: '100%', padding: 66, background: '#faf9f5',
      fontFamily: 'Onest', color: '#181915',
    },
  },
    h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: 650 } },
      h('div', { style: { fontSize: 33, padding: '7px 16px', background: '#ffda39' } }, profile.role),
      h('div', { style: { display: 'flex', flexDirection: 'column', fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, margin: '32px 0' } },
        h('div', {}, profile.firstName), h('div', {}, profile.surnames)),
      h('div', { style: { fontSize: 28 } }, 'Vue.js 3 · TypeScript · Node.js · SSR'),
      h('div', { style: { fontSize: 24, marginTop: 16, color: '#51524d' } }, `${profile.city}, ${profile.region}`),
    ),
    h('img', {
      src: `data:image/jpeg;base64,${photo.toString('base64')}`,
      width: 394, height: 394, style: { borderRadius: 16 },
    }),
  );

  const svg = await satori(card, {
    width: 1200, height: 630,
    fonts: [
      { name: 'Onest', data: regular, weight: 400 },
      { name: 'Onest', data: bold, weight: 800 },
    ],
  });

  return new Response(new Uint8Array(new Resvg(svg).render().asPng()), {
    headers: { 'Content-Type': 'image/png' },
  });
}
