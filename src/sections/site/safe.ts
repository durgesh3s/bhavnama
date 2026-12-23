/**
 * Graceful wrappers around lib/data loaders. A loader that throws (missing file or schema error) yields null,
 * so the page shows "—" instead of breaking the build. Every failure is logged once at build time.
 */
const warned = new Set<string>();
export function safe<T>(name: string, fn: () => T): T | null {
  try {
    return fn();
  } catch (e: any) {
    if (!warned.has(name)) {
      warned.add(name);
      console.warn(`[site] data "${name}" unavailable: ${String(e?.message ?? e).split('\n')[0].slice(0, 160)}`);
    }
    return null;
  }
}
