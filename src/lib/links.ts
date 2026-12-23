/** Canonical URL builders so links across sections cannot drift from the entries they point to. */
import { slugify } from './format';
export const U = {
  home: '/', fuelHub: (f: 'petrol' | 'diesel' | 'cng' | 'lpg') => `/${f}-price/`, fuelCity: (f: string, city: string) => `/${f}-price/${city}/`,
  gold: '/gold-rate/', silver: '/silver-rate/', goldHistory: (ym: string) => `/gold-rate/history/${ym}/`, silverHistory: (ym: string) => `/silver-rate/history/${ym}/`,
  ipoHub: '/ipo/', ipo: (slug: string) => `/ipo/${slug}/`, allotment: '/ipo/allotment-status/', whyNoGmp: '/ipo/why-no-gmp/',
  mandiHub: '/mandi-bhav/', mandiState: (s: string) => `/mandi-bhav/${s}/`, mandiMarket: (s: string, m: string) => `/mandi-bhav/${s}/${m}/`,
  crop: (c: string) => `/mandi-bhav/crop/${c}/`, cropState: (c: string, s: string) => `/mandi-bhav/crop/${c}/${s}/`, msp: '/msp/',
  bankHub: '/bank-holidays/', bankMonth: (m: string) => `/bank-holidays/${m}/`, bankState: (s: string) => `/bank-holidays/${s}/`, bankToday: '/is-bank-open-today/',
  marketHolidays: '/stock-market-holidays/',
  calc: (slug: string) => `/${slug}/`,
};
export { slugify };
