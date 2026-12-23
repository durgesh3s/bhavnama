import type { PageEntry, SectionModule } from '../../seo/types';
/** fuel section: owned by the p2-fuel builder. */
export function getEntries(): PageEntry[] { return []; }
export const section: SectionModule = { id: 'fuel' as any, getEntries };
