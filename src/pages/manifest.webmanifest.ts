import { SITE_NAME } from '../config';
export const prerender = true;
export function GET() {
  const manifest = {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: 'Daily prices and dates for India: petrol, gold, IPO, mandi and bank holidays.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#faf8f3',
    theme_color: '#14342b',
    lang: 'en-IN',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2) + '\n', { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' } });
}
