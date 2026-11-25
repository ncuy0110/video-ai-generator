#!/usr/bin/env node
/**
 * scripts/verify-orphans.cjs
 *
 * Dead-code gate: find source files under src/ and stories/ that NOTHING
 * imports. Those files still compile, still lint clean, and still rot.
 *
 * ENTRY POINTS (never reported as orphans):
 *   src/index.ts   — the Remotion entry point
 *   src/Root.tsx   — the composition registry
 *   anything registered as a Composition inside src/Root.tsx
 *
 * Usage:  node scripts/verify-orphans.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SCAN_DIRS = ['src', 'stories'];

/** Collect every .ts/.tsx file under a directory. */
const walk = (dir, acc = []) => {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.tsx?$/.test(entry.name)) acc.push(full);
  }
  return acc;
};

const files = SCAN_DIRS.flatMap((d) => walk(path.join(ROOT, d)));
const sources = new Map(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));

/** Files that are legitimately not imported by anything. */
const ENTRY_POINTS = new Set([
  path.join(ROOT, 'src', 'index.ts'),
  path.join(ROOT, 'src', 'Root.tsx'),
]);

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A file is "reachable" when some OTHER file mentions its module name in an
 * import statement.
 */
const reachable = new Set();

for (const [file] of sources) {
  const moduleName = path.basename(file).replace(/\.tsx?$/, '');
  for (const [other, otherSrc] of sources) {
    if (other === file) continue;
    const rel = path
      .relative(path.dirname(other), file)
      .replace(/\\/g, '/')
      .replace(/\.tsx?$/, '');
    const mentionsModule = new RegExp(
      `['"][^'"]*${escapeRe(moduleName)}['"]`,
    ).test(otherSrc);
    const mentionsRelPath = new RegExp(
      `['"][^'"]*${escapeRe(rel)}[^'"]*['"]`,
    ).test(otherSrc);
    if (mentionsModule || mentionsRelPath) {
      reachable.add(file);
      break;
    }
  }
}

// A composition component is referenced by name in Root.tsx's
// `<Composition component={X} />` prop — that is a usage, not an import.
const rootSrc = sources.get(path.join(ROOT, 'src', 'Root.tsx')) ?? '';
for (const file of files) {
  const moduleName = path.basename(file).replace(/\.tsx?$/, '');
  if (new RegExp(`component=\\{${escapeRe(moduleName)}\\}`).test(rootSrc)) {
    reachable.add(file);
  }
}

const orphans = files.filter((f) => !reachable.has(f) && !ENTRY_POINTS.has(f));

if (orphans.length > 0) {
  console.error('\n❌ Orphan source files (imported by nothing):\n');
  for (const o of orphans) console.error(`   - ${path.relative(ROOT, o).replace(/\\/g, '/')}`);
  console.error(
    '\nDelete them, or wire them in. Dead code still compiles, still lints clean,\n' +
      'and still rots — it is the main way a frozen engine stops being trustworthy.\n',
  );
  process.exit(1);
}

console.log(
  `✅ No orphan source files — all ${files.length} modules under src/ and stories/ are reachable.`,
);
