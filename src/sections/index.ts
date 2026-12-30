import type { SectionModule } from '../seo/types';
import { section as site } from './site/entries';
import { section as fuel } from './fuel/entries';
import { section as gold } from './gold/entries';
import { section as ipo } from './ipo/entries';
import { section as mandi } from './mandi/entries';
import { section as holidays } from './holidays/entries';
import { section as more } from './more/entries';
export const sections: SectionModule[] = [site, fuel, gold, ipo, mandi, holidays, more];
