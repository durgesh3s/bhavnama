/** Deterministic variant picker so prose varies by page but stays stable across builds. */
export function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function pick<T>(seed: string, options: T[]): T { return options[hash(seed) % options.length]; }
/** Join list as "a, b and c" (en) / "a, b और c" (hi). */
export function listJoin(items: string[], lang: 'en' | 'hi' = 'en'): string {
  const and = lang === 'hi' ? 'और' : 'and';
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ` ${and} ` + items[items.length - 1];
}
export const stripTags = (s: string) => s.replace(/<[^>]+>/g, '');
