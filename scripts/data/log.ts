/** One-line JSON logs for the data pipeline: grep-able in GitHub Actions output. */
export type Level = 'info' | 'warn' | 'error';
export function log(level: Level, job: string, msg: string, extra: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ ts: new Date().toISOString(), level, job, msg, ...extra });
  (level === 'error' ? console.error : console.log)(line);
}
