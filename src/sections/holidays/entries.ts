import type { PageEntry, SectionModule } from '../../seo/types';
/** holidays section: owned by the p2-holidays builder. */
export function getEntries(): PageEntry[] { return []; }
export const section: SectionModule = { id: 'holidays' as any, getEntries };
