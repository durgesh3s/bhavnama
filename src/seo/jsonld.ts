import type { PageEntry, FaqItem } from './types';
import { SITE_NAME, SITE_URL, absUrl } from '../config';
import { stripTags } from '../lib/text';

export function breadcrumbLd(entry: PageEntry) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: entry.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absUrl(c.url) })) };
}
export function faqLd(items: FaqItem[]) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: stripTags(f.a) } })) };
}
export function homeLd() {
  return [
    { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/', logo: absUrl('/icons/icon-512.png') },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL + '/', inLanguage: ['en-IN', 'hi-IN'] },
  ];
}
export function webAppLd(entry: PageEntry, category = 'FinanceApplication') {
  return { '@context': 'https://schema.org', '@type': 'WebApplication', name: entry.h1, url: absUrl(entry.url), applicationCategory: category, operatingSystem: 'Any', inLanguage: entry.lang === 'hi' ? 'hi-IN' : 'en-IN', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } };
}
export function datasetLd(entry: PageEntry, opts: { name: string; description: string; creator?: string; license?: string }) {
  return { '@context': 'https://schema.org', '@type': 'Dataset', name: opts.name, description: opts.description, url: absUrl(entry.url), creator: { '@type': 'Organization', name: opts.creator ?? SITE_NAME }, dateModified: entry.lastmod, isAccessibleForFree: true, license: opts.license ?? 'https://data.gov.in/government-open-data-license-india' };
}
