#!/usr/bin/env node
// ds:add — merge canon-ds-template into this monorepo as a guest (@canon/* packages).
// Usage: pnpm ds:add   (CANON_TEMPLATE_DIR overrides the default ../canon-ds-template path)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const canonDir = resolve(root, process.env.CANON_TEMPLATE_DIR ?? '../canon-ds-template');

const scaffold = join(canonDir, 'scripts', 'scaffold.mjs');
if (!existsSync(scaffold)) {
  console.error(`canon scaffolder not found: ${scaffold}`);
  console.error('Set CANON_TEMPLATE_DIR to a clone of canon-ds-template with --merge support (PR #15).');
  process.exit(1);
}

const res = spawnSync(process.execPath, [scaffold, '--dir=.', '--merge', '--defaults', '--force'], {
  cwd: root,
  stdio: 'inherit',
});
if (res.status !== 0) process.exit(res.status ?? 1);

// Canon blueprint scripts import scripts/lib/* from the repo root; guest mode keeps the host's
// scripts/, so sync the canon helpers in (existing host files win).
const canonLib = join(canonDir, 'scripts', 'lib');
const hostLib = join(root, 'scripts', 'lib');
if (existsSync(canonLib)) {
  mkdirSync(hostLib, { recursive: true });
  for (const f of readdirSync(canonLib)) {
    const dest = join(hostLib, f);
    if (!existsSync(dest)) cpSync(join(canonLib, f), dest);
  }
}

// Host-wins catalog merging keeps host versions on conflicts, but canon packages are built and
// tested against the canon catalog — pin canon workspace packages to the canon template's own
// catalog entries so they resolve as shipped.
const wsText = readFileSync(join(canonDir, 'pnpm-workspace.yaml'), 'utf8');
const canonCatalog = {};
let inCatalog = false;
for (const line of wsText.split('\n')) {
  if (/^catalog:\s*$/.test(line)) {
    inCatalog = true;
    continue;
  }
  if (inCatalog && /^\S/.test(line)) inCatalog = false;
  if (inCatalog) {
    const m = line.match(/^\s+'?([^':]+)'?:\s*(\S+)/);
    if (m) canonCatalog[m[1]] = m[2];
  }
}
const manifest = JSON.parse(readFileSync(join(root, '.canon-manifest.json'), 'utf8'));
for (const dir of manifest.workspace ?? []) {
  const pkgPath = join(root, dir, 'package.json');
  if (!existsSync(pkgPath)) continue;
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  let changed = false;
  for (const sec of ['dependencies', 'devDependencies', 'peerDependencies']) {
    for (const [k, v] of Object.entries(pkg[sec] ?? {})) {
      if (v === 'catalog:' && canonCatalog[k]) {
        pkg[sec][k] = canonCatalog[k];
        changed = true;
      }
    }
  }
  if (changed) writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

console.log('\nNext: pnpm install && pnpm build && pnpm doctor');
