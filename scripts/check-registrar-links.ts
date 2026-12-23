/**
 * Checks every registrar allotment link in data/manual/registrars.json.
 * Not part of `npm run build`: run it by hand before a release, or from a scheduled job.
 * Exits 1 when any link fails, so it can gate a release. Sends a generic User-Agent and no personal data.
 * Usage: npx tsx scripts/check-registrar-links.ts
 */
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'data/manual/registrars.json');
const TIMEOUT_MS = 15000;
const UA = 'Mozilla/5.0 (compatible; link-check/1.0)';

interface Reg { slug: string; name: string; allotment_url: string | null; checked_on?: string }

async function check(url: string): Promise<{ ok: boolean; status: number | string }> {
  for (const method of ['HEAD', 'GET'] as const) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', headers: { 'user-agent': UA, accept: 'text/html,*/*' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      const ok = res.status >= 200 && res.status < 400;
      if (method === 'HEAD' && !ok) continue; // some hosts refuse or mishandle HEAD; confirm with GET
      return { ok, status: res.status };
    } catch (e) {
      if (method === 'GET') return { ok: false, status: (e as Error).name === 'TimeoutError' ? 'timeout' : 'network error' };
    }
  }
  return { ok: false, status: 'no response' };
}

async function main() {
  const regs: Reg[] = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  let failed = 0;
  for (const r of regs) {
    if (!r.allotment_url) { console.log(`SKIP  ${r.slug}: no allotment URL`); failed++; continue; }
    const res = await check(r.allotment_url);
    console.log(`${res.ok ? 'OK   ' : 'FAIL '} ${r.slug} ${res.status} ${r.allotment_url}`);
    if (!res.ok) failed++;
  }
  console.log(`\n${regs.length - failed} of ${regs.length} registrar links OK`);
  if (failed) process.exit(1);
}
main();
