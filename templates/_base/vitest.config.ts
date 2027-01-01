import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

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
  resolve: {
    alias: myappAliases(),
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    environment: 'node',
  },
});
