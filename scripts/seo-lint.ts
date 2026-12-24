/**
 * Build-time SEO lint (spec section 5.3). Runs after `astro build`; exits 1 on any error.
 * Also writes docs/keyword-ownership.csv. Set LINT_WARN_ONLY=1 to print without failing.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { loadEnv } from './env';
loadEnv();
import { getAllEntries } from '../src/seo/registry';
import { normalizeQuery } from '../src/seo/normalize';
import { SITE_URL, MAX_FILES, SITE_MODE } from '../src/config';
import { constants } from '../src/lib/data';
import type { PageEntry } from '../src/seo/types';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const errors: string[] = [];
const warns: string[] = [];
const err = (rule: string, msg: string) => errors.push(`[rule ${rule}] ${msg}`);
const warn = (msg: string) => warns.push(msg);

if (!fs.existsSync(DIST)) { console.error('dist/ missing: run astro build first'); process.exit(1); }

// ---------- helpers
function walk(dir: string, out: string[] = []): string[] {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    f.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const decode = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const textOf = (html: string) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
function mainHtml(html: string): string { const m = html.match(/<main[\s\S]*?<\/main>/); return m ? m[0] : ''; }
function proseOf(main: string): string {
  let s = main;
  for (const tag of ['table', 'script', 'style', 'nav', 'aside', 'form', 'svg', 'button', 'select']) s = s.replace(new RegExp(`<${tag}[\\b\\s>][\\s\\S]*?</${tag}>`, 'g'), ' ');
  s = s.replace(/<(ul|ol)[^>]*class="[^"]*(related|az|chips)[^"]*"[\s\S]*?<\/\1>/g, ' '); // link lists are not prose
  return textOf(s);
}
const words = (t: string) => t.split(/\s+/).filter(Boolean);
const urlOfFile = (f: string) => '/' + path.relative(DIST, f).replace(/index\.html$/, '').replace(/\\/g, '/');
const attr = (tag: string, name: string) => (tag.match(new RegExp(`${name}="([^"]*)"`)) ?? [])[1];

// ---------- entries
const entries = getAllEntries();
const byUrl = new Map(entries.map((e) => [e.url, e]));
const indexable = entries.filter((e) => e.indexable);

// Rule 1: one query one page (per language, normalised)
{
  const owner = new Map<string, string>();
  const csv: string[] = ['query,normalised,lang,owner_url,kind'];
  for (const e of indexable) {
    for (const [q, kind] of [[e.primary, 'primary'], ...e.secondary.map((s) => [s, 'secondary'])] as [string, string][]) {
      const n = normalizeQuery(q);
      if (!n) { err('1', `${e.url}: query "${q}" normalises to empty`); continue; }
      const key = `${e.lang}|${n}`;
      const prev = owner.get(key);
      if (prev && prev !== e.url) err('1', `query "${q}" (normalised "${n}", ${e.lang}) owned by both ${prev} and ${e.url}`);
      else owner.set(key, e.url);
      csv.push(`"${q.replace(/"/g, '""')}","${n}",${e.lang},${e.url},${kind}`);
    }
  }
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/keyword-ownership.csv'), csv.join('\n') + '\n');
}

// Rule 2 + 3 (entries)
{
  const seen: Record<string, Map<string, string>> = { title: new Map(), h1: new Map(), description: new Map() };
  for (const e of indexable) {
    for (const k of ['title', 'h1', 'description'] as const) {
      const v = e[k].trim().toLowerCase();
      const p = seen[k].get(v);
      if (p) err('2', `duplicate ${k} on ${p} and ${e.url}: "${e[k]}"`); else seen[k].set(v, e.url);
    }
    const prim = e.primary.toLowerCase();
    if (!e.title.toLowerCase().includes(prim)) err('3', `${e.url}: title lacks primary query "${e.primary}" (title: "${e.title}")`);
    if (!e.h1.toLowerCase().includes(prim)) err('3', `${e.url}: H1 lacks primary query "${e.primary}" (h1: "${e.h1}")`);
    if (e.title.length > 70) warn(`${e.url}: title ${e.title.length} chars`);
    if (e.description.length > 165) warn(`${e.url}: description ${e.description.length} chars`);
    if (e.alternate) {
      const alt = byUrl.get(e.alternate);
      if (!alt) err('5', `${e.url}: alternate ${e.alternate} has no entry`);
      else if (alt.alternate !== e.url) err('5', `hreflang not reciprocal: ${e.url} -> ${e.alternate} -> ${alt.alternate}`);
      else if (alt.lang === e.lang) err('5', `${e.url}: alternate has same language`);
    }
  }
}

// Production: every content section must have real pages (fixture-only sections are dropped)
if (SITE_MODE === 'production' && !process.env.ALLOW_EMPTY_SECTIONS) {
  for (const sec of ['fuel', 'gold', 'ipo', 'mandi', 'holidays']) if (!indexable.some((e) => e.section === sec)) err('section', `production build has no pages for section "${sec}" (real data missing). Set ALLOW_EMPTY_SECTIONS=1 to ship without it.`);
}

// ---------- built pages
const files = walk(DIST);
if (files.length > MAX_FILES) err('9', `dist has ${files.length} files, over the ${MAX_FILES} budget`);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const builtUrls = new Map<string, string>();
const ALLOW_UNMAPPED = new Set(['/404.html']);
for (const f of htmlFiles) {
  const rel = '/' + path.relative(DIST, f).replace(/\\/g, '/');
  if (ALLOW_UNMAPPED.has(rel) || rel.startsWith('/_astro/')) continue;
  if (!rel.endsWith('/index.html')) { warn(`non-directory html: ${rel}`); continue; }
  builtUrls.set(urlOfFile(f), f);
}
// Rule 4
for (const u of builtUrls.keys()) if (!byUrl.has(u)) err('4', `built page without keyword-map entry: ${u}`);
for (const e of entries) if (!builtUrls.has(e.url)) err('4', `keyword-map entry without built page: ${e.url}`);

// pass over built HTML
type Page = { url: string; entry: PageEntry; prose: string; links: string[]; anchors: { text: string; href: string }[]; shingles?: Uint32Array };
const pages: Page[] = [];
const primaryOwner = new Map<string, string>(); // `${lang}|${primary lower}` -> url
for (const e of indexable) primaryOwner.set(`${e.lang}|${e.primary.toLowerCase()}`, e.url);
const GMP = /\bGMP\b|grey[\s-]?market|ग्रे\s*मार्केट/i;
const GMP_OK = new Set(['/ipo/why-no-gmp/', '/hi/ipo/why-no-gmp/']);
const inbound = new Map<string, number>();

for (const [url, file] of builtUrls) {
  const entry = byUrl.get(url); if (!entry) continue;
  const html = fs.readFileSync(file, 'utf8');
  const gz = zlib.gzipSync(html).length;
  if (gz > 80 * 1024) err('size', `${url}: HTML is ${(gz / 1024).toFixed(0)} KB gzipped (max 80 KB)`);
  // canonical + robots
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) ?? [])[1];
  if (entry.indexable && canon !== SITE_URL + url) err('5', `${url}: canonical is ${canon}, expected ${SITE_URL + url}`);
  const robots = (html.match(/<meta name="robots" content="([^"]+)"/) ?? [])[1] ?? '';
  if (entry.indexable && /noindex/.test(robots)) err('5', `${url}: indexable entry but page is noindex`);
  if (!entry.indexable && !/noindex/.test(robots)) err('5', `${url}: non-indexable entry but page lacks noindex`);
  // hreflang in the HTML
  if (entry.alternate) {
    const alts = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    const want = SITE_URL + entry.alternate;
    if (!alts.some(([, h]) => h === want)) err('5', `${url}: missing hreflang link to ${want}`);
    if (!alts.some(([l]) => l === 'x-default')) err('5', `${url}: missing x-default hreflang`);
  }
  // title/h1 in HTML match entry
  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1] ?? '');
  if (title !== entry.title) err('2', `${url}: <title> differs from entry.title`);
  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (entry.indexable && h1s.length !== 1) err('3', `${url}: has ${h1s.length} <h1> elements`);
  const main = mainHtml(html);
  const mainText = textOf(main);
  if (!GMP_OK.has(url) && GMP.test(textOf(html.replace(/<script[\s\S]*?<\/script>/g, '')))) err('GMP', `${url}: contains GMP / grey market wording`);
  // JSON-LD must parse and match visible content basics
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const o = JSON.parse(m[1]);
      if (o['@type'] === 'BreadcrumbList' && !(o.itemListElement?.length)) err('ld', `${url}: empty BreadcrumbList`);
      if (o['@type'] === 'FAQPage') for (const q of o.mainEntity ?? []) if (!html.replace(/&quot;/g, '"').includes(String(q.name).slice(0, 25).replace(/&/g, '&amp;'))) warn(`${url}: FAQ schema question not visible: ${q.name}`);
    } catch { err('ld', `${url}: invalid JSON-LD`); }
  }
  // anchors
  const anchors: { text: string; href: string }[] = [];
  const links: string[] = [];
  for (const m of html.matchAll(/<a\s[^>]*href="([^"#]*)(#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g)) {
    let href = m[1]; if (!href || /^(https?:|mailto:|tel:|javascript:)/.test(href)) continue;
    if (!href.startsWith('/')) continue;
    links.push(href);
  }
  for (const m of main.matchAll(/<a\s[^>]*href="([^"#]*)(?:#[^"]*)?"[^>]*>([\s\S]*?)<\/a>/g)) {
    if (!m[1].startsWith('/')) continue;
    anchors.push({ text: textOf(m[2]).toLowerCase(), href: m[1] });
  }
  // Rule 6
  for (const a of anchors) {
    const own = primaryOwner.get(`${entry.lang}|${a.text}`);
    if (own && own !== a.href && own !== url) err('6', `${url}: anchor "${a.text}" links to ${a.href}, but ${own} owns that query`);
  }
  // Rule 7
  const prose = proseOf(main);
  const wc = words(prose).length;
  if (entry.indexable) {
    if (wc < 250) err('7', `${url}: only ${wc} words of unique body text (<250)`);
    if (/<section class="answer"[\s\S]*?<span class="val">—<\/span>/.test(main)) err('7', `${url}: answer box has no main value but page is indexable`);
  }
  // ad slots
  const adCount = (main.match(/class="ad ad-s\d"/g) ?? []).length;
  if (adCount > 3) err('ads', `${url}: ${adCount} ad slots (max 3)`);
  if (/<section class="calc"[\s\S]*?class="ad ad-s\d"[\s\S]*?<\/section>/.test(main) && /<section class="calc"[^>]*>(?:(?!<\/section>)[\s\S])*class="ad ad-s/.test(main)) err('ads', `${url}: ad slot inside calculator`);
  void mainText;
  pages.push({ url, entry, prose, links, anchors });
  for (const l of new Set(links)) if (l !== url) inbound.set(l, (inbound.get(l) ?? 0) + 1);
}

// Rule 5b: orphan check + 3-click depth
{
  const graph = new Map(pages.map((p) => [p.url, [...new Set(p.links)]]));
  const depth = new Map<string, number>([['/', 0], ['/hi/', 0]]); const q = ['/', '/hi/'];
  while (q.length) { const u = q.shift()!; for (const l of graph.get(u) ?? []) if (!depth.has(l) && graph.has(l)) { depth.set(l, depth.get(u)! + 1); q.push(l); } }
  const parent = new Map<string, string>(); { const q2 = ['/', '/hi/']; const seen2 = new Set(['/', '/hi/']); while (q2.length) { const u = q2.shift()!; for (const l of graph.get(u) ?? []) if (!seen2.has(l) && graph.has(l)) { seen2.add(l); parent.set(l, u); q2.push(l); } } }
  const dbg = process.env.LINT_DEBUG_URL; if (dbg) { const chain: string[] = []; for (let u: string | undefined = dbg; u; u = parent.get(u)) chain.push(u); console.log('PATH', chain.reverse().join(' > ')); }
  for (const p of pages) {
    if (!p.entry.indexable || p.url === '/' || p.url === '/hi/') continue;
    if (!(inbound.get(p.url) ?? 0)) err('orphan', `${p.url}: no inbound internal links`);
    const d = depth.get(p.url);
    if (d === undefined) err('orphan', `${p.url}: not reachable from the home page`);
    else if (d > 3) err('depth', `${p.url}: ${d} clicks from home (max 3)`);
  }
}

// Rule 8: near-duplicate bodies within a page type (5-word shingles, MinHash candidate search then exact check)
{
  const K = 64; const seeds = Array.from({ length: K }, (_, i) => (Math.imul(i + 1, 0x9e3779b1) ^ 0x85ebca6b) >>> 0);
  const h32 = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const sig = (set: Set<number>) => { const out = new Uint32Array(K).fill(0xffffffff); for (const x of set) for (let i = 0; i < K; i++) { const v = (Math.imul(x ^ seeds[i], 0x2545f491) >>> 0); if (v < out[i]) out[i] = v; } return out; };
  const groups = new Map<string, { p: Page; set: Set<number>; sg: Uint32Array }[]>();
  for (const p of pages) {
    if (!p.entry.indexable) continue;
    const w = words(p.prose.toLowerCase().replace(/[0-9₹,.%]+/g, '#'));
    const set = new Set<number>(); for (let i = 0; i + 5 <= w.length; i++) set.add(h32(w.slice(i, i + 5).join(' ')));
    const key = p.entry.group ?? p.entry.type; if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ p, set, sg: sig(set) });
  }
  let seed = 12345; const rnd = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
  const exact = (a: Set<number>, b: Set<number>) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / (a.size + b.size - n || 1); };
  let compared = 0;
  for (const [key, arr] of groups) {
    if (arr.length < 2) continue;
    arr.sort((a, b) => (a.p.url < b.p.url ? -1 : 1));
    const flagged = new Set<string>();
    for (let i = 0; i < arr.length; i++) {
      const cand = new Set<number>();
      if (arr.length <= 150) { for (let j = i + 1; j < arr.length; j++) cand.add(j); }
      else {
        for (let d = 1; d <= 4; d++) { if (i + d < arr.length) cand.add(i + d); }
        for (let r = 0; r < Math.min(24, arr.length - 1); r++) cand.add(Math.floor(rnd() * arr.length));
      }
      for (const j of cand) {
        if (j === i) continue; compared++;
        let agree = 0; for (let k = 0; k < K; k++) if (arr[i].sg[k] === arr[j].sg[k]) agree++;
        if (agree / K < 0.6) continue;
        const sim = exact(arr[i].set, arr[j].set);
        const pair = [arr[i].p.url, arr[j].p.url].sort().join(' ~ ');
        if (sim > 0.8 && !flagged.has(pair)) { flagged.add(pair); err('8', `${key}: ${(sim * 100).toFixed(0)}% similar bodies: ${pair}`); }
      }
    }
  }
  console.log(`similarity: ${compared} pairs compared across ${groups.size} page types`);
}

// Sitemap sanity: only indexable URLs, none noindex
{
  const sm = files.filter((f) => /sitemap[^/]*\.xml$/.test(f) && !/sitemap-index/.test(f));
  const inSitemap = new Set<string>();
  for (const f of sm) for (const m of fs.readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = m[1].replace(SITE_URL, ''); inSitemap.add(u);
    const e = byUrl.get(u); if (!e) err('sitemap', `sitemap lists unknown URL ${u}`); else if (!e.indexable) err('sitemap', `sitemap lists non-indexable URL ${u}`);
  }
  if (sm.length) for (const e of indexable) if (!inSitemap.has(e.url)) err('sitemap', `indexable URL missing from sitemaps: ${e.url}`);
  if (!sm.length) warn('no sitemap files found in dist (site builder output pending)');
}

// Asset budgets: CSS <= 20 KB gz, our JS <= 30 KB gz per file
for (const f of files.filter((x) => /\/_astro\//.test(x))) {
  const gzs = zlib.gzipSync(fs.readFileSync(f)).length;
  if (f.endsWith('.css') && gzs > 20 * 1024) err('size', `${path.basename(f)}: CSS ${(gzs / 1024).toFixed(1)} KB gz (max 20)`);
  if (f.endsWith('.js') && gzs > 30 * 1024) warn(`${path.basename(f)}: JS ${(gzs / 1024).toFixed(1)} KB gz (budget 30, framework chunks excepted)`);
}

// Constants freshness (120 days)
{
  const now = Date.now();
  for (const [k, c] of Object.entries(constants())) {
    const age = (now - new Date(c.checked_on).getTime()) / 86400000;
    if (age > 120) err('constants', `constant ${k} was checked ${Math.round(age)} days ago (max 120)`);
    if (SITE_MODE === 'production' && c.value == null) warn(`constant ${k} has no value`);
    if (/UNVERIFIED|NEEDS OWNER/i.test(c.note ?? '')) { if (SITE_MODE === 'production' && !process.env.ALLOW_UNVERIFIED) err('constants', `constant ${k} is flagged unverified: verify against the official page, then clear the note (or set ALLOW_UNVERIFIED=1 knowingly)`); else warn(`constant ${k} is flagged unverified`); }
    if (!/^https?:\/\//.test(c.source_url)) err('constants', `constant ${k} lacks source_url`);
  }
}

// ---------- report
const summary = `SEO lint: ${entries.length} entries (${indexable.length} indexable), ${builtUrls.size} built pages, ${files.length} files, ${errors.length} errors, ${warns.length} warnings`;
const report = [summary, '', ...errors.map((e) => 'ERROR ' + e), ...warns.slice(0, 200).map((w) => 'WARN  ' + w)].join('\n');
fs.writeFileSync(path.join(ROOT, 'docs/lint-report.txt'), report + '\n');
console.log(summary);
for (const e of errors.slice(0, 60)) console.log('ERROR', e);
if (errors.length > 60) console.log(`... and ${errors.length - 60} more (see docs/lint-report.txt)`);
if (errors.length && !process.env.LINT_WARN_ONLY) process.exit(1);
