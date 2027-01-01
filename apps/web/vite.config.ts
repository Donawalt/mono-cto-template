import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export function myappAliases(): Record<string, string> {
  const aliases: Record<string, string> = {};
  const roots = [
    fileURLToPath(new URL('./vendor', import.meta.url)),
    fileURLToPath(new URL('../packages', import.meta.url)),
  ];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const dir of readdirSync(root)) {
      const src = `${root}/${dir}/src`;
      if (existsSync(src)) aliases[`@myapp/${dir}`] = src;
    }
  }
  return aliases;
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...myappAliases(),
    },
  },
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
