# Return-visit features: My gold, price alerts, share card, daily video

## What exists
- `/my-gold/` and `/hi/my-gold/` (noindex): holdings saved in the browser (localStorage key `mygold.v1`), value today, change vs the previous reading, 60-day chart, Telegram price alert form, today's card and video downloads. Script: `src/scripts/mygold.ts`.
- `/rates.json`: latest indicative gold and silver per gram plus 60 days of history. Used by the tracker and by the alerts Worker.
- Saved city: the near-you bar (`src/scripts/geo.ts`) now has "Choose my city". A returning visitor who saved a city and opens `/petrol-price/` goes straight to that city page (not bots, not when coming from our own pages, not with `?all=1`).
- Card and video: `scripts/card.ts` writes `dist/card/today.png` (1080x1350), three 1080x1920 slides and `today.mp4` (about 15 s, silent) on every build. Hindi text uses the Mukta fonts in `assets/fonts` (OFL licence).
- Telegram daily post (`scripts/telegram-daily.ts`): short summary plus the video (falls back to the picture, then to text) and buttons to My gold, petrol by city, "is bank open today" and the home page. Data comes from `scripts/lib/digest.ts`, shared with the card.

## Price alerts: how they work
1. The page sends `{code, metal, dir, price}` to the Worker (`POST /api/alert`) and opens `https://t.me/bhavnama_bot?start=<code>`.
2. Telegram calls the Worker webhook (`/tg`); `/start <code>` binds the alert to that chat. `/list` and `/stop` work in the bot.
3. After every `daily-data` run (after deploy and smoke test) the workflow calls `POST /api/check`; the Worker reads `https://bhavnama.in/rates.json` and messages every chat whose level was crossed. Each alert fires once and is deleted. Max 5 per chat.
4. A chat that blocks the bot is removed on the next check.

## Where things live
- Worker: `cron-worker/` (name `bhavnama-cron`, Cloudflare account of durgesh.singh.sde, URL `https://bhavnama-cron.jobpilot-api.workers.dev`). KV namespace `ALERTS` (id in `wrangler.toml`).
- Worker secrets: `GITHUB_TOKEN`, `BOT_TOKEN`, `TG_SECRET` (also given to Telegram `setWebhook` as `secret_token`), `CHECK_SECRET`.
- GitHub secret `ALERT_CHECK_SECRET` = the same value as the Worker's `CHECK_SECRET`.
- Deploy the Worker: `cd cron-worker && CLOUDFLARE_ACCOUNT_ID=6316009d27c21ff20b77538067ceb821 npx wrangler@4 deploy`.
- Webhook: `curl https://api.telegram.org/bot<token>/setWebhook -d url=https://bhavnama-cron.jobpilot-api.workers.dev/tg -d secret_token=<TG_SECRET> -d 'allowed_updates=["message"]'`.
- The free Workers plan allows 5 cron triggers per account, so the Worker keeps one cron (06:30 IST dispatch) and alerts are triggered by the workflow call instead.
- Free KV limits: 1,000 writes and 100,000 reads per day. Each alert costs about 3 writes.

## Posting the video to YouTube Shorts or Instagram
The video file is public at `https://bhavnama.in/card/today.mp4` after every deploy. Uploading it to a YouTube or Instagram channel needs that channel's own login, so it is not automated. The Telegram channel gets it automatically.

## Rain and IPO alerts (added 30 Dec 2026)
- `kind: rain` (name, lat, lng) persists. When the check runs, the Worker asks Open-Meteo for today's and tomorrow's rain chance and messages the chat if either is 60% or more, at most once per IST day (`lastFired`).
- `kind: ipo` (name, event open/close/allotment/listing, date) fires on that IST date and is then deleted. The date cannot be in the past.
- Limit is 8 alerts per chat across all kinds. Pages: `/weather/` and `/ipo-reminder/`.
