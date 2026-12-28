/** npm run data: runs the live adapters (gold now; mandi when the API is reachable). Manual files are validated by the build. */
import { spawnSync } from 'node:child_process';
import { log } from './log';
const run = (j: string) => {
  const t0 = Date.now();
  const r = spawnSync('npx', ['tsx', `scripts/data/${j}.ts`], { stdio: 'inherit' });
  const ok = r.status === 0;
  log(ok ? 'info' : 'error', j, ok ? 'adapter finished' : 'adapter failed', { status: r.status, ms: Date.now() - t0 });
  return ok;
};
const only = process.argv[2];
const jobs = ['gold', 'mandi'].filter((j) => !only || only === j);
let ok = true; for (const j of jobs) ok = run(j) && ok;
process.exit(ok ? 0 : 1);
