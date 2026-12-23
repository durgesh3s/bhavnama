import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import { loadEnvFile } from 'node:process';
try { loadEnvFile('.env'); } catch {}

export default defineConfig({
  site: process.env.SITE_URL || 'https://aajkabhav.example',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [preact()],
  compressHTML: true,
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 4096 } },
});
