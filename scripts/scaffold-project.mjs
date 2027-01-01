import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const dest = process.env.DEST;
const repoRoot = process.env.REPO_ROOT;
const slug = process.env.PROJECT_SLUG || 'myapp-project';

if (!dest || !repoRoot) {
  console.error('DEST and REPO_ROOT env vars are required');
  process.exit(1);
}

const pkgPath = join(dest, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));

const workspaceYaml = readFileSync(join(repoRoot, 'pnpm-workspace.yaml'), 'utf8');
const catalog = {};
{
  const lines = workspaceYaml.split('\n');
  let inCatalog = false;
  for (const line of lines) {
    if (/^catalog:/.test(line)) { inCatalog = true; continue; }
    if (inCatalog && /^[a-zA-Z]/.test(line)) { inCatalog = false; }
    if (inCatalog) {
      const m = line.match(/^\s+['"]?([^'"\s]+)['"]?\s*:\s*['"]?([^'"\s]+)['"]?\s*$/);
      if (m) catalog[m[1]] = m[2];
    }
  }
}

function resolveVersion(name, version) {
  if (version === 'catalog:' || version?.startsWith('catalog:')) {
    const key = version === 'catalog:' ? name : version.slice('catalog:'.length);
    return catalog[key] ?? version;
  }
  return version;
}

const vendored = new Set();

function vendorPackage(scopedName) {
  const short = scopedName.replace(/^@myapp\//, '');
  if (vendored.has(short)) return;
  vendored.add(short);

  const srcPkgDir = join(repoRoot, 'packages', short);
  const srcSrc = join(srcPkgDir, 'src');
  if (!existsSync(srcSrc)) {
    throw new Error(`Cannot vendor ${scopedName}: ${srcSrc} does not exist`);
  }
  const destVendor = join(dest, 'vendor', short);
  rmSync(destVendor, { recursive: true, force: true });
  mkdirSync(dirname(destVendor), { recursive: true });
  cpSync(srcSrc, join(destVendor, 'src'), { recursive: true });

  const srcPkg = JSON.parse(readFileSync(join(srcPkgDir, 'package.json'), 'utf8'));
  for (const [depName, depVersion] of Object.entries(srcPkg.dependencies ?? {})) {
    if (typeof depVersion === 'string' && depVersion.startsWith('workspace:')) {
      vendorPackage(depName);
      continue;
    }
    pkg.dependencies ??= {};
    const resolved = resolveVersion(depName, depVersion);
    if (!pkg.dependencies[depName]) pkg.dependencies[depName] = resolved;
  }
}

for (const field of ['dependencies', 'devDependencies']) {
  const deps = pkg[field];
  if (!deps) continue;
  for (const [name, version] of Object.entries(deps)) {
    if (typeof version === 'string' && version.startsWith('workspace:')) {
      vendorPackage(name);
      delete deps[name];
    } else if (typeof version === 'string') {
      deps[name] = resolveVersion(name, version);
    }
  }
  if (Object.keys(deps).length === 0) delete pkg[field];
}

pkg.name = slug;

writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

if (vendored.size > 0) {
  console.log(`  vendored: ${[...vendored].map((v) => `@myapp/${v}`).join(', ')}`);
}
console.log('  package.json merged (name=' + slug + ')');
