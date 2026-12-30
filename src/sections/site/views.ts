import Home from './Home.astro';
import TrustPage from './TrustPage.astro';
import DataSources from './DataSources.astro';
import Calculators from './Calculators.astro';
import SitemapPage from './SitemapPage.astro';
import Widgets from './Widgets.astro';
import EmbedGold from './EmbedGold.astro';
import EmbedPetrol from './EmbedPetrol.astro';
import MyGold from './MyGold.astro';

/** Views for every site-level page type. Trust pages share one template; data sources has its own. */
export const views: Record<string, any> = {
  home: Home,
  'trust-about': TrustPage,
  'trust-contact': TrustPage,
  'trust-privacy-policy': TrustPage,
  'trust-terms': TrustPage,
  'trust-disclaimer': TrustPage,
  'trust-editorial-policy': TrustPage,
  'trust-data-sources': DataSources,
  'trust-corrections': TrustPage,
  'util-calculators': Calculators,
  'util-sitemap': SitemapPage,
  'util-widgets': Widgets,
  'util-my-gold': MyGold,
  'embed-gold': EmbedGold,
  'embed-petrol': EmbedPetrol,
};
