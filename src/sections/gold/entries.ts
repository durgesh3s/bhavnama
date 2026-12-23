import type { PageEntry, SectionModule } from '../../seo/types';
/** gold section: owned by the p2-gold builder. */
export function getEntries(): PageEntry[] { return []; }
export const section: SectionModule = { id: 'gold' as any, getEntries };
