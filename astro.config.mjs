// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://maksym21l.github.io',
  output: 'static',
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  build: { inlineStylesheets: 'always' },
  image: { responsiveStyles: true },
  compressHTML: true,
});
