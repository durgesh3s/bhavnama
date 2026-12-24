// Sends every *.pages.dev hostname (the production one and the per-deploy preview ones) to the real domain.
// Copied next to dist/ at upload time (see .github/workflows/daily-data.yml); wrangler picks up ./functions.
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname.endsWith('.pages.dev')) {
    return Response.redirect('https://bhavnama.in' + url.pathname + url.search, 301);
  }
  return next();
}
