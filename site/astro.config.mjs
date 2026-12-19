import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://taha-67.github.io',
  base: '/Taha-67/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    assets: '_astro',
  },
});
