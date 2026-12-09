import { defineConfig } from 'astro/config';

const base = process.env.ASTRO_BASE ?? '/';
const formulare = `${base.replace(/\/$/, '')}/verein/formulare/`;

export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://mansenfranzen.github.io',
  base,
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/mein-garten/kosten': `${formulare}#kosten-und-zahlungen`,
    '/verein/kosten': `${formulare}#kosten-und-zahlungen`,
    '/mein-garten/formulare': formulare,
  },
});
