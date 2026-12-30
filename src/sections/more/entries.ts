/**
 * "More tools" section: browser file tools, weather, government schemes (+ eligibility checker), places to visit this month,
 * best mandi price and IPO date reminders. Pages are data-driven; the client scripts live in src/scripts.
 * Scheme facts come only from data/manual/schemes.json, which holds values read on official pages; entries without a verified
 * benefit are skipped, never filled in.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { PageEntry, SectionModule, Lang, FaqItem } from '../../seo/types';
import { TOOLS } from './tools-content';
import { P } from './pages-content';

const lp = (lang: Lang, p: string) => (lang === 'hi' ? '/hi' + p : p);
const home = (lang: Lang) => ({ name: lang === 'hi' ? 'होम' : 'Home', url: lang === 'hi' ? '/hi/' : '/' });
const readJson = <T,>(p: string, fb: T): T => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), p), 'utf8')) as T; } catch { return fb; } };

export interface Scheme {
  slug: string; name: string; name_hi: string | null; category: string | null; ministry: string | null;
  benefit_en: string | null; benefit_hi: string | null; benefit_amount_inr: number | null;
  eligibility: any; who_en: string[]; who_hi: string[]; documents_en: string[]; documents_hi: string[];
  how_to_apply_en: string | null; how_to_apply_hi: string | null; official_url: string | null; apply_url: string | null;
  last_date: string | null; source_url: string | null; source_note: string | null;
}
export const verifiedSchemes = (): { checked_on: string; schemes: Scheme[] } => {
  const f = readJson<{ checked_on: string; schemes: Scheme[] }>('data/manual/schemes.json', { checked_on: '', schemes: [] });
  return { checked_on: f.checked_on, schemes: f.schemes.filter((s) => s.benefit_en && s.benefit_hi && s.name_hi && s.source_url) };
};
export const touristPlaces = () => readJson<{ checked_on: string; places: any[] }>('data/manual/tourist.json', { checked_on: '', places: [] });

export function getEntries(): PageEntry[] {
  const out: PageEntry[] = [];
  const lastmod = '2026-12-30T10:00:00+05:30';
  const add = (lang: Lang, e: Partial<PageEntry> & Pick<PageEntry, 'url' | 'type' | 'primary' | 'title' | 'h1' | 'description' | 'props'> & { crumbName: string; hub?: { name: string; url: string } }) => {
    const { crumbName, hub, ...rest } = e;
    out.push({
      lang, section: 'util', secondary: [], intent: 'tool', indexable: true, lastmod, sitemap: 'tools', alternate: lang === 'en' ? '/hi' + e.url : e.url.replace(/^\/hi/, ''),
      crumbs: [home(lang), ...(hub ? [hub] : []), { name: crumbName, url: e.url }], ...rest,
    } as PageEntry);
  };

  for (const lang of ['en', 'hi'] as Lang[]) {
    const hi = lang === 'hi';
    const C = P[lang];
    const hubUrl = lp(lang, '/file-tools/');
    const hubCrumb = { name: C.toolsHub.crumb, url: hubUrl };

    // File tools hub + tools
    add(lang, { url: hubUrl, type: 'more-hub', group: 'more-hub', primary: C.toolsHub.primary, secondary: C.toolsHub.secondary, title: C.toolsHub.title, h1: C.toolsHub.h1, description: C.toolsHub.description,
      crumbName: C.toolsHub.crumb, props: { kind: 'tools-hub', intro: C.toolsHub.intro, sections: C.toolsHub.sections, faqs: C.toolsHub.faqs, related: [], tools: TOOLS.map((t) => ({ href: lp(lang, `/${t.slug}/`), name: t[lang].h1, text: t[lang].intro })) } });
    for (const t of TOOLS) {
      const c = t[lang];
      add(lang, { url: lp(lang, `/${t.slug}/`), type: 'more-tool', group: 'more-tool', primary: c.primary, secondary: c.secondary, title: c.title, h1: c.h1, description: c.description, crumbName: c.primary, hub: hubCrumb,
        props: { kind: 'tool', tool: { slug: t.slug, kind: t.kind, accept: t.accept }, intro: c.intro, sections: [{ h: C.howHeading, ol: c.how }, { h: C.goodHeading, p: c.notes }], faqs: c.faqs,
          related: TOOLS.filter((x) => x.slug !== t.slug).slice(0, 4).map((x) => ({ text: x[lang].primary, href: lp(lang, `/${x.slug}/`) })).concat([{ text: C.toolsHub.primary, href: hubUrl }]) } });
    }

    // Weather
    add(lang, { url: lp(lang, '/weather/'), type: 'more-weather', group: 'more-weather', primary: C.weather.primary, secondary: C.weather.secondary, title: C.weather.title, h1: C.weather.h1, description: C.weather.description, crumbName: C.weather.crumb,
      props: { kind: 'weather', intro: C.weather.intro, sections: C.weather.sections, faqs: C.weather.faqs, related: C.weather.related(lang) } });

    // Tourist
    const tp = touristPlaces();
    add(lang, { url: lp(lang, '/places-to-visit-this-month/'), type: 'more-tourist', group: 'more-tourist', primary: C.tourist.primary, secondary: C.tourist.secondary, title: C.tourist.title, h1: C.tourist.h1, description: C.tourist.description, crumbName: C.tourist.crumb,
      props: { kind: 'tourist', intro: C.tourist.intro, places: tp.places, sections: C.tourist.sections(tp.places), faqs: C.tourist.faqs, related: C.tourist.related(lang), checked: tp.checked_on } });

    // Best mandi
    add(lang, { url: lp(lang, '/best-mandi-price/'), type: 'more-mandi', group: 'more-mandi', primary: C.mandi.primary, secondary: C.mandi.secondary, title: C.mandi.title, h1: C.mandi.h1, description: C.mandi.description, crumbName: C.mandi.crumb,
      props: { kind: 'best-mandi', intro: C.mandi.intro, sections: C.mandi.sections, faqs: C.mandi.faqs, related: C.mandi.related(lang) } });

    // IPO reminder
    add(lang, { url: lp(lang, '/ipo-reminder/'), type: 'more-ipo', group: 'more-ipo', primary: C.ipo.primary, secondary: C.ipo.secondary, title: C.ipo.title, h1: C.ipo.h1, description: C.ipo.description, crumbName: C.ipo.crumb,
      props: { kind: 'ipo-reminder', intro: C.ipo.intro, sections: C.ipo.sections, faqs: C.ipo.faqs, related: C.ipo.related(lang) } });

    // Schemes
    const sf = verifiedSchemes();
    if (sf.schemes.length) {
      const sHub = lp(lang, '/government-schemes/');
      const sCrumb = { name: C.schemes.crumb, url: sHub };
      add(lang, { url: sHub, type: 'more-schemes-hub', group: 'more-schemes-hub', primary: C.schemes.primary, secondary: C.schemes.secondary, title: C.schemes.title, h1: C.schemes.h1, description: C.schemes.description, crumbName: C.schemes.crumb,
        props: { kind: 'schemes-hub', intro: C.schemes.intro, sections: C.schemes.sections(sf.checked_on), faqs: C.schemes.faqs, related: C.schemes.related(lang),
          list: sf.schemes.map((s) => ({ href: lp(lang, `/government-schemes/${s.slug}/`), name: hi ? s.name_hi : s.name, text: hi ? s.benefit_hi : s.benefit_en })) } });
      add(lang, { url: lp(lang, '/scheme-eligibility-checker/'), type: 'more-checker', group: 'more-checker', primary: C.checker.primary, secondary: C.checker.secondary, title: C.checker.title, h1: C.checker.h1, description: C.checker.description, crumbName: C.checker.crumb, hub: sCrumb,
        props: { kind: 'checker', intro: C.checker.intro, sections: C.checker.sections(sf.schemes.map((s) => (hi ? s.name_hi : s.name)!)), faqs: C.checker.faqs, related: [{ text: C.schemes.primary, href: sHub }],
          schemes: sf.schemes.map((s) => ({ slug: s.slug, name: s.name, name_hi: s.name_hi, eligibility: s.eligibility })) } });
      for (const s of sf.schemes) {
        const d = C.schemeDetail(s, sf.checked_on);
        add(lang, { url: lp(lang, `/government-schemes/${s.slug}/`), type: 'more-scheme', group: 'more-scheme', primary: d.primary, secondary: [], title: d.title, h1: d.h1, description: d.description, crumbName: d.primary, hub: sCrumb,
          props: { kind: 'scheme', intro: d.intro, sections: d.sections, faqs: d.faqs, related: [{ text: C.schemes.primary, href: sHub }, { text: C.checker.primary, href: lp(lang, '/scheme-eligibility-checker/') }],
            source: { url: s.source_url, official: s.official_url, apply: s.apply_url, checked: sf.checked_on } } });
      }
    }
  }
  return out;
}
export const section: SectionModule = { id: 'more' as any, getEntries };
export type { FaqItem };
