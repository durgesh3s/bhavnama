# Deploy safety: smoke test, rollback, backup

Cloudflare Pages Direct Upload has no one-click rollback through the API we use, so `.github/workflows/daily-data.yml` does it itself.

1. **Deploy** the fresh build (data refresh included).
2. **Smoke test** (`steps.smoke`): curl `/`, `/hi/`, `/petrol-price/`, `/gold-rate/`, `/mandi-bhav/`, `/ipo/`, `/bank-holidays/`, `/sitemap-index.xml`, `/robots.txt` on `https://bhavnama.in`. Each needs HTTP 200 and a non-empty body, with 4 tries 10 s apart. Output is one JSON line per path.
3. **Roll back** (only if the smoke test failed): check out the data folders from `$GITHUB_SHA` (the commit the run started from, so the data that was live before this run), rebuild, redeploy. The job still ends red and the Telegram "daily-data failed" alert fires.

Limits: this restores the previous *data*. If the code itself is broken, revert the commit on `main`; the next push or workflow run redeploys. A failed `npm run build` (SEO lint included) stops the job before any deploy, so the live site is untouched.

## Backup
All data lives in git: `data/`, `src/data/gold`, `src/data/mandi` are committed after each refresh (`data: refresh <date>`). Git history is the backup and the audit trail. Restore a day with `git checkout <sha> -- data src/data/gold src/data/mandi`. The repo is public on GitHub, so every clone is another copy.

## Logs
Pipeline scripts print one JSON object per line (`scripts/data/log.ts`: `ts`, `level`, `job`, `msg`, extras). Filter in Actions with `"level":"error"`.
