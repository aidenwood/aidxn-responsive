// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  site: 'https://responsive.aidxn.com',
  integrations: [
    react(),
    tailwind(),
  ],
});
