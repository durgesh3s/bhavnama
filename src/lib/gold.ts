import { TROY_OZ_G, TOLA_G, SOVEREIGN_G } from './format';
export const KARATS = [24, 22, 18, 14] as const;
export const PURITY: Record<number, number> = { 24: 1, 22: 0.916, 18: 0.75, 14: 0.585 };

/** INR per gram of 24K = USD/oz x USDINR / 31.1035 x (1 + duty). Duty comes from constants (CBIC). */
export function goldPerGram24(xauUsd: number, usdInr: number, dutyPct: number): number { return (xauUsd * usdInr) / TROY_OZ_G * (1 + dutyPct / 100); }
export function silverPerGram(xagUsd: number, usdInr: number, dutyPct: number): number { return (xagUsd * usdInr) / TROY_OZ_G * (1 + dutyPct / 100); }
export const karatPerGram = (g24: number, karat: number) => g24 * (PURITY[karat] ?? karat / 24);
export const UNIT_G = { g: 1, tola: TOLA_G, sovereign: SOVEREIGN_G, oz: TROY_OZ_G, kg: 1000 } as const;
export type Unit = keyof typeof UNIT_G;
export const toGrams = (v: number, unit: Unit) => v * UNIT_G[unit];
