import { defineConfig } from 'vitest/config';
import { myappAliases } from './vite.config';

export default defineConfig({
  resolve: {
    alias: myappAliases(),
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
});
