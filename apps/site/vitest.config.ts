import { defineConfig } from 'vitest/config';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const pkg = (name: string) => {
  const vendored = resolve(__dirname, `vendor/${name}/src`);
  return existsSync(vendored) ? vendored : resolve(__dirname, `../../packages/${name}/src`);
};

export default defineConfig({
  resolve: {
    alias: {
      '@myapp/db': pkg('db'),
      '@myapp/lib': pkg('lib'),
      '@myapp/server-utils': pkg('server-utils'),
      '@myapp/types': pkg('types'),
    },
  },
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
  },
});
