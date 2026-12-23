/**
 * File budget for the mandi section (prompt section 7). Pure logic, unit-tested.
 * Cut order when over the ceiling:
 *  1. Hindi-only market pages
 *  2. crop x state pages with the fewest reporting mandis (ascending)
 *  3. market pages reported on fewer than 7 of the last 30 days (only when 7+ days of history exist)
 * Everything else is never cut.
 */
export interface BudgetCandidate {
  url: string;
  kind: 'market' | 'crop-state' | 'other';
  lang: 'en' | 'hi';
  mandis: number;       // reporting mandis (crop x state)
  daysSeen: number;     // distinct days reported in the last 30 (markets)
  files?: number;       // HTML files this candidate stands for (an en+hi pair is 2); default 1
}
export interface BudgetResult { kept: string[]; cut: Record<string, number>; total: number; ceiling: number; over: boolean }

export const MANDI_FILE_CEILING = 10000;

export function applyBudget(cands: BudgetCandidate[], fixedFiles: number, historyDays: number, ceiling = MANDI_FILE_CEILING): BudgetResult {
  const cut: Record<string, number> = {};
  let live = [...cands];
  const w = (c: BudgetCandidate) => c.files ?? 1;
  let total = fixedFiles + live.reduce((a, c) => a + w(c), 0);
  const over = () => total > ceiling;
  const drop = (rule: string, pred: (c: BudgetCandidate) => boolean, order?: (a: BudgetCandidate, b: BudgetCandidate) => number) => {
    if (!over()) return;
    const hits = live.filter(pred).sort(order ?? ((a, b) => (a.url < b.url ? -1 : 1)));
    for (const c of hits) {
      if (!over()) break;
      live = live.filter((x) => x !== c);
      total -= w(c);
      cut[rule] = (cut[rule] ?? 0) + 1;
    }
  };
  drop('1-hindi-market', (c) => c.kind === 'market' && c.lang === 'hi');
  drop('2-crop-state-fewest-mandis', (c) => c.kind === 'crop-state', (a, b) => a.mandis - b.mandis || (a.url < b.url ? -1 : 1));
  if (historyDays >= 7) drop('3-market-under-7-of-30-days', (c) => c.kind === 'market' && c.daysSeen < 7, (a, b) => a.daysSeen - b.daysSeen || (a.url < b.url ? -1 : 1));
  return { kept: live.map((c) => c.url), cut, total, ceiling, over: over() };
}
