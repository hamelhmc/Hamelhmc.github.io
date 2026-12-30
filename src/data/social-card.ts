import { createElement as h } from 'react';
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';
import { profile, portrait, project } from './profile';

export async function socialCard(isProject = false) {
  const fonts = 'node_modules/@fontsource/onest/files/onest-latin';
  const [regular, bold, photo] = await Promise.all([
    readFile(fonts + '-400-normal.woff'),
    readFile(fonts + '-800-normal.woff'),
    isProject ? sharp('src/assets/yourplace.webp').png().toBuffer() : readFile('public' + portrait),
  ]);
  const label = isProject ? 'Proyecto web' : profile.role;
  const stack = (isProject ? project.highlights : profile.headline).join(' · ');
  const card = h('div', {
    style: {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      width: '100%', height: '100%', padding: 66, background: '#faf9f5',
      fontFamily: 'Onest', color: '#181915',
    },
  },
    h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', width: isProject ? 448 : 650 } },
      h('div', { style: { fontSize: label.length > 33 ? 26 : 33, padding: '7px 16px', background: '#ffda39' } }, label),
      h('div', { style: { display: 'flex', flexDirection: 'column', fontSize: 76, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, margin: '32px 0' } },
        isProject ? project.name : h('div', {}, profile.firstName),
        !isProject && h('div', {}, profile.surnames)),
      h('div', { style: { fontSize: stack.length > 44 ? 23 : 28 } }, stack),
      h('div', { style: { fontSize: 24, marginTop: 16, color: '#51524d' } }, isProject ? profile.name : profile.city + ', ' + profile.region),
    ),
    h('img', {
      src: 'data:image/' + (isProject ? 'png' : 'jpeg') + ';base64,' + photo.toString('base64'),
      width: isProject ? 598 : 394, height: isProject ? 381 : 394,
      style: { borderRadius: 16, border: isProject ? '2px solid #cecfc5' : 'none' },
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
