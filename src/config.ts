/** Single place for brand + environment. Changing the brand or domain is a one-line change here (or via env). */
const env = (typeof process !== 'undefined' ? process.env : {}) as Record<string, string | undefined>;
const iv = (typeof import.meta !== 'undefined' ? (import.meta as any).env : {}) ?? {};
const get = (k: string, d = ''): string => env[k] ?? iv[k] ?? d;

export const SITE_NAME = get('SITE_NAME', 'Aaj ka Bhav');
export const SITE_NAME_HI = get('SITE_NAME_HI', 'आज का भाव');
export const SITE_URL = get('SITE_URL', 'https://aajkabhav.example').replace(/\/$/, '');
export const SITE_MODE: 'preview' | 'production' = get('SITE_MODE', 'preview') === 'production' ? 'production' : 'preview';
export const ADS_ENABLED = get('ADS_ENABLED') === 'true';
export const ADSENSE_PUB_ID = get('ADSENSE_PUB_ID');
export const CLARITY_ID = get('CLARITY_ID');
export const CF_ANALYTICS_TOKEN = get('CF_ANALYTICS_TOKEN');
export const INDEXNOW_KEY = get('INDEXNOW_KEY', 'aajkabhav0indexnow0placeholder0key');
export const TZ = 'Asia/Kolkata';
export const MAX_FILES = 15000;

/** Placeholders until the owner supplies real values (see docs/LAUNCH_CHECKLIST.md). */
export const OPERATOR = {
  name: '[Operator name, to be added by owner]',
  email: 'contact@aajkabhav.example',
  whatsappChannel: 'https://whatsapp.com/channel/PLACEHOLDER',
  telegram: 'https://t.me/PLACEHOLDER',
};
export const absUrl = (path: string) => SITE_URL + path;
