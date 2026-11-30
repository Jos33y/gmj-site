import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Primary domain once registered; preview builds override with SITE_URL.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://goodmorningjesusministry.org',
  integrations: [react()],
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
