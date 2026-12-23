import type { PageEntry, SectionModule } from '../../seo/types';
/** ipo section: owned by the p2-ipo builder. */
export function getEntries(): PageEntry[] { return []; }
export const section: SectionModule = { id: 'ipo' as any, getEntries };
