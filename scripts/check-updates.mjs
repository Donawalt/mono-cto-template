import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const args = process.argv.slice(2);
const MODE = args.includes('--json') ? 'json'
  : args.includes('--write') ? 'write'
  : args.includes('--audit') ? 'audit'
  : args.includes('--doctor') ? 'doctor'
  : 'table';

function run(cmd, cmdArgs, opts = {}) {
  const res = spawnSync(cmd, cmdArgs, { cwd: root, encoding: 'utf8', ...opts });
  return { status: res.status, stdout: res.stdout ?? '', stderr: res.stderr ?? '' };
}

function tryJson(text) {
  try { return JSON.parse(text); } catch { return null; }
}

function parseVersion(v) {
  const m = String(v).replace(/^[\^~>=\s]*/, '').match(/(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function compareVersions(a, b) {
  const pa = parseVersion(a); const pb = parseVersion(b);
  if (!pa || !pb) return 0;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

function bumpType(current, latest) {
  const pa = parseVersion(current); const pb = parseVersion(latest);
  if (!pa || !pb) return 'unknown';
  if (pb[0] > pa[0]) return 'major';
  if (pb[1] > pa[1]) return 'minor';
  if (pb[2] > pa[2]) return 'patch';
  return 'none';
}

function satisfies(version, range) {
  const v = parseVersion(version);
  if (!v || !range) return true;
  const r = String(range).trim();
  let m = r.match(/^>=\s*(.+)$/);
  if (m) return compareVersions(version, m[1]) >= 0;
  m = r.match(/^\^(\d+)\./);
  if (m) {
    const base = parseVersion(r.slice(1));
    if (!base) return true;
    if (base[0] > 0) return v[0] === base[0] && compareVersions(version, r.slice(1)) >= 0;
    return v[0] === 0 && v[1] === base[1] && compareVersions(version, r.slice(1)) >= 0;
  }
  m = r.match(/^~(\d+\.\d+)/);
  if (m) {
    const base = parseVersion(r.slice(1));
    return v[0] === base[0] && v[1] === base[1] && compareVersions(version, r.slice(1)) >= 0;
  }
  m = r.match(/^(\d+\.\d+\.\d+)/);
  if (m) return compareVersions(version, m[1]) === 0;
  return true;
}

function readCatalog() {
  const file = join(root, 'pnpm-workspace.yaml');
  const catalog = {};
  if (!existsSync(file)) return catalog;
  let inCatalog = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^catalog:/.test(line)) { inCatalog = true; continue; }
    if (inCatalog && /^[a-zA-Z]/.test(line)) { inCatalog = false; }
    if (inCatalog) {
      const m = line.match(/^\s+['"]?([^'"\s]+)['"]?\s*:\s*['"]?([^'"\s]+)['"]?\s*$/);
      if (m) catalog[m[1]] = m[2];
    }
  }
  return catalog;
}

function collectOutdated() {
  const res = run('pnpm', ['outdated', '-r', '--json']);
  const data = tryJson(res.stdout);
  const entries = [];
  if (Array.isArray(data)) {
    for (const project of data) {
      if (!project || typeof project !== 'object') continue;
      for (const [name, info] of Object.entries(project)) {
        if (info?.latest && info?.current && info.current !== info.latest) {
          entries.push({ package: name, current: info.current, latest: info.latest, type: info.type ?? 'dependencies', workspace: info.workspace ?? '' });
        }
      }
    }
  } else if (data && typeof data === 'object') {
    for (const [name, info] of Object.entries(data)) {
      if (info?.latest && info?.current && info.current !== info.latest) {
        entries.push({ package: name, current: info.current, latest: info.latest, type: info.type ?? 'dependencies', workspace: '' });
      }
    }
  }
  const catalog = readCatalog();
  for (const [name, range] of Object.entries(catalog)) {
    const latestRes = run('npm', ['view', name, 'version']);
    const latest = latestRes.stdout.trim();
    const current = parseVersion(range)?.join('.') ?? range;
    if (latest && parseVersion(latest) && compareVersions(latest, current) > 0) {
      entries.push({ package: name, current: range, latest, type: 'catalog', workspace: 'pnpm-workspace.yaml' });
    }
  }
  return entries;
}

function collectVulnerabilities() {
  const res = run('pnpm', ['audit', '--json']);
  const data = tryJson(res.stdout) ?? {};
  let ignored = [];
  try {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    ignored = pkg.pnpm?.auditConfig?.ignoreCves ?? [];
  } catch { /* no ignore list */ }
  const advisories = Object.values(data.advisories ?? {}).filter((a) => {
    const cves = a.cves ?? [];
    if (a.github_advisory_id) cves.push(a.github_advisory_id);
    return !cves.some((c) => ignored.includes(c));
  });
  const bySeverity = { info: 0, low: 0, moderate: 0, high: 0, critical: 0 };
  for (const a of advisories) {
    if (bySeverity[a.severity] !== undefined) bySeverity[a.severity] += 1;
  }
  return {
    total: advisories.length,
    ignoredCves: ignored,
    bySeverity,
  };
}

function collectEngines() {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const engines = pkg.engines ?? {};
  const pnpmVersion = run('pnpm', ['--version']).stdout.trim();
  const checks = [];
  if (engines.node) {
    checks.push({ name: 'node', required: engines.node, actual: process.version, ok: satisfies(process.version, engines.node) });
  }
  if (engines.pnpm) {
    checks.push({ name: 'pnpm', required: engines.pnpm, actual: pnpmVersion, ok: satisfies(pnpmVersion, engines.pnpm) });
  }
  return { required: engines, actual: { node: process.version, pnpm: pnpmVersion }, checks, ok: checks.every((c) => c.ok) };
}

function installCheck() {
  const res = run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts', '--reporter=append-only']);
  const output = res.stdout + res.stderr;
  const conflicts = [];
  let drift = false;
  if (res.status !== 0) {
    if (/ERESOLVE|peer dependenc|Could not resolve/i.test(output)) {
      for (const line of output.split('\n')) {
        if (/ERESOLVE|peer dependenc|Could not resolve/i.test(line)) conflicts.push(line.trim());
      }
    } else {
      drift = true;
    }
  }
  return { ok: res.status === 0, drift, peerConflicts: conflicts };
}

function findTestFiles(dir) {
  const found = [];
  if (!existsSync(dir)) return found;
  const walk = (d) => {
    for (const entry of readdirSync(d)) {
      if (entry === 'node_modules' || entry === 'dist' || entry === 'build' || entry === '.astro') continue;
      const full = join(d, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (/\.test\.(ts|tsx|js|jsx|mjs)$/.test(entry)) found.push(full);
    }
  };
  walk(dir);
  return found;
}

function templateHealth() {
  const templatesDir = join(root, 'templates');
  const templates = [];
  const errors = [];
  for (const name of readdirSync(templatesDir)) {
    if (name.startsWith('_')) continue;
    const dir = join(templatesDir, name);
    if (!statSync(dir).isDirectory()) continue;
    const configPath = join(dir, 'template.config.json');
    let config = {};
    if (existsSync(configPath)) {
      config = tryJson(readFileSync(configPath, 'utf8')) ?? {};
    }
    if (config.status === 'paused') {
      templates.push({ name, status: 'paused', errors: [] });
      continue;
    }
    const errs = [];
    const pkgPath = join(dir, 'package.json');
    if (!existsSync(pkgPath)) errs.push('missing package.json');
    if (!existsSync(join(dir, 'tsconfig.json'))) errs.push('missing tsconfig.json');
    const tests = findTestFiles(dir);
    if (tests.length === 0) errs.push('no test files (*.test.ts)');
    if (existsSync(pkgPath) && existsSync(configPath)) {
      const pkg = tryJson(readFileSync(pkgPath, 'utf8')) ?? {};
      const norm = (o) => JSON.stringify(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b)));
      if (norm(config.dependencies) !== norm(pkg.dependencies)) errs.push('template.config.json dependencies drift from package.json');
      if (norm(config.devDependencies) !== norm(pkg.devDependencies)) errs.push('template.config.json devDependencies drift from package.json');
    }
    if (errs.length > 0) errors.push(...errs.map((e) => `${name}: ${e}`));
    templates.push({ name, status: config.status ?? 'active', testFiles: tests.length, errors: errs });
  }
  return { templates, errors, ok: errors.length === 0 };
}

function workspaceSanity() {
  const errors = [];
  const appsDir = join(root, 'apps');
  const dirs = [...readdirSync(join(root, 'packages')).map((d) => join(root, 'packages', d)), ...readdirSync(join(root, 'templates')).filter((d) => !d.startsWith('_')).map((d) => join(root, 'templates', d)), ...(existsSync(appsDir) ? readdirSync(appsDir).map((d) => join(appsDir, d)) : [])];
  const known = new Set();
  for (const d of readdirSync(join(root, 'packages'))) {
    const p = join(root, 'packages', d, 'package.json');
    if (existsSync(p)) known.add(JSON.parse(readFileSync(p, 'utf8')).name);
  }
  for (const dir of dirs) {
    const p = join(dir, 'package.json');
    if (!existsSync(p)) continue;
    const pkg = JSON.parse(readFileSync(p, 'utf8'));
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      for (const [name, version] of Object.entries(pkg[field] ?? {})) {
        if (typeof version === 'string' && version.startsWith('workspace:') && !known.has(name)) {
          errors.push(`${pkg.name}: workspace dep ${name} has no matching package in packages/`);
        }
      }
    }
  }
  return { errors, ok: errors.length === 0 };
}

function printTable(outdated) {
  if (outdated.length === 0) {
    console.log('All dependencies are up to date.');
    return;
  }
  console.log('Outdated dependencies:\n');
  console.log(['PACKAGE', 'CURRENT', 'LATEST', 'BUMP', 'WHERE'].map((h) => h.padEnd(24)).join(''));
  console.log('-'.repeat(100));
  for (const e of outdated) {
    const bump = bumpType(e.current, e.latest);
    console.log([e.package, e.current, e.latest, bump, e.workspace || e.type].map((s) => String(s).padEnd(24)).join(''));
  }
}

function modeWrite() {
  const outdated = collectOutdated();
  const apply = outdated.filter((e) => e.type !== 'catalog' && bumpType(e.current, e.latest) !== 'major' && bumpType(e.current, e.latest) !== 'none');
  const catalogApply = outdated.filter((e) => e.type === 'catalog' && bumpType(e.current, e.latest) !== 'major' && bumpType(e.current, e.latest) !== 'none');
  const majors = outdated.filter((e) => bumpType(e.current, e.latest) === 'major');
  if (apply.length > 0) {
    const specs = apply.map((e) => `${e.package}@${e.latest}`);
    console.log(`Applying minor/patch updates: ${specs.join(', ')}`);
    const res = run('pnpm', ['update', '-r', ...specs]);
    if (res.status !== 0) console.error(res.stderr);
  }
  if (catalogApply.length > 0) {
    const file = join(root, 'pnpm-workspace.yaml');
    let yaml = readFileSync(file, 'utf8');
    for (const e of catalogApply) {
      console.log(`Updating catalog entry ${e.package} ${e.current} -> ^${e.latest}`);
      yaml = yaml.replace(new RegExp(`(${e.package.replace(/[/.]/g, '\\$&')}\\s*:\\s*['"]?)[^'"\\s]+(['"]?)`, 'm'), `$1^${e.latest}$2`);
    }
    writeFileSync(file, yaml);
    run('pnpm', ['install']);
  }
  if (majors.length > 0) {
    console.log('\nMajor upgrades skipped — review changelogs manually:');
    for (const e of majors) console.log(`  ${e.package}: ${e.current} -> ${e.latest} (${e.workspace || e.type})`);
  }
  if (apply.length === 0 && catalogApply.length === 0) console.log('Nothing to update (minor/patch only).');
}

if (MODE === 'audit') {
  const res = run('pnpm', ['audit', '--json']);
  process.stdout.write(res.stdout || res.stderr);
  process.exit(0);
}

const outdated = collectOutdated();
const vulnerabilities = collectVulnerabilities();
const engines = collectEngines();
const health = templateHealth();

if (MODE === 'write') {
  modeWrite();
  process.exit(0);
}

if (MODE === 'json') {
  const install = installCheck();
  const report = {
    outdated,
    breakingMajors: outdated.filter((e) => bumpType(e.current, e.latest) === 'major'),
    vulnerabilities,
    engines,
    peerConflicts: install.peerConflicts,
    templateHealth: health,
  };
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  const bad = vulnerabilities.bySeverity.high + vulnerabilities.bySeverity.critical;
  process.exit(bad > 0 || !health.ok || !engines.ok ? 1 : 0);
}

if (MODE === 'doctor') {
  const install = installCheck();
  const ws = workspaceSanity();
  let failed = false;
  const section = (title, ok) => {
    console.log(`${ok ? '✓' : '✗'} ${title}`);
    if (!ok) failed = true;
  };
  console.log('Environment:');
  for (const c of engines.checks) {
    console.log(`  ${c.ok ? '✓' : '✗'} ${c.name} ${c.actual} (required ${c.required})`);
    if (!c.ok) failed = true;
  }
  section('lockfile in sync (pnpm install --frozen-lockfile)', install.ok && !install.drift);
  if (install.peerConflicts.length > 0) {
    section('peer conflicts', false);
    for (const c of install.peerConflicts) console.log(`  ${c}`);
  } else {
    section('peer conflicts', true);
  }
  section('workspace:* deps resolve to packages/', ws.ok);
  for (const e of ws.errors) console.log(`  ${e}`);
  section('template integrity', health.ok);
  for (const e of health.errors) console.log(`  ${e}`);
  process.exit(failed ? 1 : 0);
}

printTable(outdated);
console.log(`\nVulnerabilities: ${vulnerabilities.total} (high: ${vulnerabilities.bySeverity.high}, critical: ${vulnerabilities.bySeverity.critical})`);
console.log('Template health: ' + (health.ok ? 'ok' : `${health.errors.length} error(s)`));
for (const e of health.errors) console.log(`  ${e}`);
