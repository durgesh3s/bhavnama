import { views as site } from './site/views';
import { views as fuel } from './fuel/views';
import { views as gold } from './gold/views';
import { views as ipo } from './ipo/views';
import { views as mandi } from './mandi/views';
import { views as holidays } from './holidays/views';
import { views as more } from './more/views';
export const views: Record<string, any> = { ...site, ...fuel, ...gold, ...ipo, ...mandi, ...holidays, ...more };
