import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Primary domain once registered; preview builds override with SITE_URL.
export default defineConfig({
  // || not ??: Docker passes an unset build argument as an empty string, which is not a valid site.
  site: process.env.SITE_URL?.trim() || 'https://goodmorningjesusministry.org',
  integrations: [react()],
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
