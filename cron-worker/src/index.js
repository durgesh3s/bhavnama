// Starts the daily-data workflow on time. When it succeeds, telegram-daily starts on its own (workflow_run).
async function dispatch(env) {
  const r = await fetch(`https://api.github.com/repos/${env.REPO}/actions/workflows/${env.WORKFLOW}/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'bhavnama-cron', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: env.REF }),
  });
  if (r.status !== 204) throw new Error(`dispatch failed: ${r.status} ${await r.text()}`);
}
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil((async () => {
      for (let i = 0; i < 3; i++) {
        try { await dispatch(env); return; } catch (e) { if (i === 2) throw e; await new Promise((res) => setTimeout(res, 30000)); }
      }
    })());
  },
  async fetch() { return new Response('bhavnama-cron: scheduled only', { status: 404 }); },
};
