import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

const pkg = (name: string) => resolve(__dirname, `../../packages/${name}/src`);

export default defineConfig({
  resolve: {
    alias: {
      '@myapp/db': pkg('db'),
      '@myapp/server-utils': pkg('server-utils'),
      '@myapp/types': pkg('types'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
  },
});
