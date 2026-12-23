/** npm run data: runs the live adapters (gold now; mandi when the API is reachable). Manual files are validated by the build. */
import { spawnSync } from 'node:child_process';
const run = (f: string) => { const r = spawnSync('npx', ['tsx', f], { stdio: 'inherit' }); if (r.status !== 0) console.error('adapter failed:', f); return r.status === 0; };
const only = process.argv[2];
const jobs = ['gold', 'mandi'].filter((j) => !only || only === j);
let ok = true; for (const j of jobs) ok = run(`scripts/data/${j}.ts`) && ok;
process.exit(ok ? 0 : 1);
