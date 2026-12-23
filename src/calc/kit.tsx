/** Shared UI kit for Preact calculators. Keep all calculators visually and behaviourally identical. */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';

/** Parse a user-typed number: accepts Indian commas, spaces, a trailing unit. Returns NaN when empty/invalid. */
export function parseNum(s: string | number | null | undefined): number {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').replace(/[,\s₹]/g, '');
  if (t === '' || t === '.' || t === '-') return NaN;
  return Number(t);
}
export const fmtINR = (n: number, dec = 0) => (isFinite(n) ? '₹' + new Intl.NumberFormat('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec, numberingSystem: 'latn' }).format(n) : '—');
export const fmtN = (n: number, dec = 2) => (isFinite(n) ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: dec, numberingSystem: 'latn' }).format(n) : '—');

let uid = 0;
const useId = (p: string) => useState(() => `${p}-${++uid}`)[0];

export function NumField(props: { label: string; value: string; onInput: (v: string) => void; hint?: string; prefilled?: string; suffix?: string; min?: number; error?: string }) {
  const id = useId('nf');
  return (
    <div class="field">
      <label for={id}>{props.label}{props.suffix ? ` (${props.suffix})` : ''}</label>
      <input id={id} type="text" inputMode="decimal" autoComplete="off" value={props.value} onInput={(e) => props.onInput((e.target as HTMLInputElement).value)} aria-describedby={`${id}-h`} aria-invalid={props.error ? 'true' : undefined} />
      <span id={`${id}-h`} class="hint">{props.prefilled ? <span class="prefill">{props.prefilled}</span> : null}{props.prefilled && props.hint ? ' · ' : ''}{props.hint}</span>
      {props.error ? <span class="err small" role="alert">{props.error}</span> : null}
    </div>
  );
}
export function SelectField<T extends string | number>(props: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; hint?: string }) {
  const id = useId('sf');
  return (
    <div class="field">
      <label for={id}>{props.label}</label>
      <select id={id} value={String(props.value)} onChange={(e) => { const raw = (e.target as HTMLSelectElement).value; const o = props.options.find((x) => String(x.value) === raw); if (o) props.onChange(o.value); }}>
        {props.options.map((o) => <option value={String(o.value)}>{o.label}</option>)}
      </select>
      {props.hint ? <span class="hint">{props.hint}</span> : null}
    </div>
  );
}
export function Seg<T extends string>(props: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div class="field"><span style="font-weight:600;font-size:.88rem" id={`seg-${props.label}`}>{props.label}</span>
      <div class="seg" role="group" aria-labelledby={`seg-${props.label}`}>
        {props.options.map((o) => <button type="button" aria-pressed={props.value === o.value ? 'true' : 'false'} onClick={() => props.onChange(o.value)}>{o.label}</button>)}
      </div>
    </div>
  );
}
export function Fields(props: { children: ComponentChildren }) { return <div class="fields">{props.children}</div>; }
/** Result region: announced politely on every change. */
export function Result(props: { children: ComponentChildren; error?: string }) {
  return <div class="result" aria-live="polite" aria-atomic="true">{props.error ? <p class="err">{props.error}</p> : props.children}</div>;
}
export function Row(props: { k: string; v: string; strong?: boolean }) {
  return <div class="row"><span>{props.k}</span><b class="num" style={props.strong ? 'font-size:1.1em' : ''}>{props.v}</b></div>;
}
export function Total(props: { label: string; value: string }) { return <div><div class="muted small">{props.label}</div><div class="total num">{props.value}</div></div>; }
