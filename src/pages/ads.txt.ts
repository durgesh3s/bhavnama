import { ADSENSE_PUB_ID } from '../config';
export const prerender = true;
/** ads.txt is generated only when ADSENSE_PUB_ID is set (format pub-XXXXXXXXXXXXXXXX). Empty body with a comment until then. */
export function GET() {
  const body = ADSENSE_PUB_ID
    ? `google.com, ${ADSENSE_PUB_ID.startsWith('pub-') ? ADSENSE_PUB_ID : 'pub-' + ADSENSE_PUB_ID}, DIRECT, f08c47fec0942fa0\n`
    : '# ads.txt is generated when ADSENSE_PUB_ID is set. Left empty until AdSense approval.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
