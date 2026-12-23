/**
 * Daily snapshots in data/history/mandi/*.json.gz (written by scripts/data/mandi.ts).
 * Trend series need >= 2 distinct days; with one day the pages say so in one line.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { median } from './normalise';
import type { RawFile } from './model';

export interface Snapshot { date: string; records: RawFile['records'] }
export interface Point { date: string; value: number }

const DIR = 'data/history/mandi';
let cache: Snapshot[] | null = null;
/** All snapshots, oldest first. Missing directory = no history yet. */
export function loadSnapshots(): Snapshot[] {
  if (cache) return cache;
  const dir = path.join(process.cwd(), DIR);
  if (!fs.existsSync(dir)) return (cache = []);
  const out: Snapshot[] = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json.gz')).sort()) {
    const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir, f))).toString('utf8'));
    if (j.fixture) continue; // fixture snapshots never feed real trends
    out.push({ date: j.date, records: j.records });
  }
  return (cache = out);
}

/** Median modal price per day for the rows passing `keep`. */
export function dailySeries(snaps: Snapshot[], keep: (r: RawFile['records'][number]) => boolean): Point[] {
  const out: Point[] = [];
  for (const s of snaps) {
    const vals = s.records.filter(keep).map((r) => r[8]);
    const m = median(vals);
    if (m != null) out.push({ date: s.date, value: m });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** Trend only when there are at least two distinct days. */
export function trendOrNull(points: Point[]): Point[] | null {
  const days = new Set(points.map((p) => p.date));
  return days.size >= 2 ? points : null;
}

/** Number of distinct snapshot days in which a market reported (for the budget's 30-day rule). */
export function daysReportedBy(snaps: Snapshot[], market: string, state: string): number {
  let n = 0;
  for (const s of snaps) if (s.records.some((r) => r[0] === state && r[2] === market)) n++;
  return n;
}
