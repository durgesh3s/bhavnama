/**
 * Which mandi pages are offered to Google. Search Console (29 Dec 2026): 70% of sampled URLs were "Crawled - currently not indexed"
 * and 92% of the sitemap was mandi pages, which drags a brand-new domain's quality down. Pages below the cut stay built and linked
 * for visitors but are noindex,follow and out of the sitemap. Raise the numbers in small batches once the earlier batch is indexed.
 */
/** Market (single mandi) pages: how many of the best-reported ones are indexable. 0 = none. Order: most days seen, then name. */
export const MARKET_PAGES_INDEXED = 0;
/** Crop x state pages need at least this many reporting mandis to be indexable. */
export const CROP_STATE_MIN_MANDIS = 30;
