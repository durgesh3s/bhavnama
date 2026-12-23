import { sitemapGroups, sitemapXml } from '../sections/site/machine';
export function getStaticPaths() {
  return sitemapGroups().map((group) => ({ params: { group }, props: { group } }));
}
export function GET({ props }: { props: { group: string } }) {
  return new Response(sitemapXml(props.group), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
