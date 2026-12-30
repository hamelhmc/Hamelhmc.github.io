import { profile } from '@/data/profile';

export function GET() {
  const manifest = {
    name: profile.title, short_name: profile.firstName, description: profile.description,
    lang: 'es-ES', start_url: '/', display: 'standalone',
    background_color: '#faf9f5', theme_color: '#faf9f5',
    icons: [192, 512].map(size => ({
      src: '/android-chrome-' + size + 'x' + size + '.png',
      sizes: size + 'x' + size, type: 'image/png', purpose: 'any maskable',
    })),
  };
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json' } });
}
