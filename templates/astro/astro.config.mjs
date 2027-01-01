import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [react(), tailwind()],
  env: {
    schema: {
      SANITY_PROJECT_ID: { context: 'server', access: 'secret', type: 'string', optional: true },
      SANITY_DATASET: { context: 'server', access: 'secret', type: 'string', optional: true },
      SANITY_API_VERSION: { context: 'server', access: 'secret', type: 'string', optional: true },
      SANITY_API_TOKEN: { context: 'server', access: 'secret', type: 'string', optional: true },
    },
  },
});
