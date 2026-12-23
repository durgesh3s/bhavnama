import { sitemapIndexXml } from '../sections/site/machine';
export const prerender = true;
export function GET() {
  return new Response(sitemapIndexXml(), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
