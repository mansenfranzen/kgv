import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.ASTRO_SITE ?? 'https://mansenfranzen.github.io',
  base: process.env.ASTRO_BASE ?? '/',
  output: 'static',
  trailingSlash: 'always',
});
