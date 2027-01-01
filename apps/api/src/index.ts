import { existsSync } from 'node:fs';
import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { createUserStore } from './store/users.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

if (!process.env.DATABASE_URL) {
  console.warn(
    'WARNING: DATABASE_URL is not set — using the in-memory demo store. ' +
      'Data is lost on restart and this is NOT safe for production. ' +
      'Set DATABASE_URL to use Drizzle (@myapp/db).'
  );
}

const store = await createUserStore();
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`API listening on http://localhost:${info.port} (docs at /docs)`);
});
