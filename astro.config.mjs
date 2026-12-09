import { defineConfig } from 'astro/config';

const base = process.env.ASTRO_BASE ?? '/';
const verein = `${base.replace(/\/$/, '')}/verein/`;

export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://mansenfranzen.github.io',
  base,
  output: 'static',
  trailingSlash: 'always',
  redirects: {
    '/mein-garten/kosten': `${verein}kosten/`,
    '/mein-garten/formulare': `${verein}#formulare-und-unterlagen`,
  },
});
