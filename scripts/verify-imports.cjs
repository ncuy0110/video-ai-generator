#!/usr/bin/env node
/**
 * scripts/verify-imports.cjs
 *
 * CASE-SENSITIVITY GATE — the single most common way a project breaks when it
 * moves from Windows to Linux.
 *
 * Windows filesystems are case-INSENSITIVE, so `import {X} from './Foo'` still
 * resolves when the file on disk is `foo.tsx`. On Linux (case-SENSITIVE) the
 * same import throws "Module not found" at build time.
 *
 * This script walks every .ts/.tsx file under src/ and stories/ and verifies
 * that each relative import resolves to a file that EXISTS with the EXACT
 * casing written in the import.
 *
 * It also verifies that every `staticFile(...)` path points at a real file
 * under public/ (those are served verbatim and are case-sensitive on Linux).
 *
 * Usage:  node scripts/verify-imports.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ROOTS = ['src', 'stories'];
const EXTENSIONS = ['', '.ts', '.tsx', '.js', '.jsx', '.json', '/index.ts', '/index.tsx'];

const problems = [];

/** Recursively collect source files under a directory. */
const walk = (dir, acc = []) => {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, acc);
    } else if (/\.tsx?$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
};

/**
 * Does `specifier` resolve to a real file, with the exact casing used?
 * On a case-insensitive filesystem `fs.existsSync` would say yes even for
 * wrong casing, so we compare the directory entries literally.
 */
const resolvesExactly = (baseDir, specifier) => {
  const target = path.resolve(baseDir, specifier);
  const rel = path.relative(ROOT, target);
  if (rel.startsWith('..')) return {ok: false, reason: 'escapes the project root'};

  // Walk the path segment by segment, comparing names EXACTLY.
  const segments = rel.split(path.sep).filter(Boolean);
  let current = ROOT;
  for (const segment of segments) {
    let entries;
    try {
      entries = fs.readdirSync(current);
    } catch {
      return {ok: false, reason: `cannot read directory ${path.relative(ROOT, current)}`};
    }
    if (!entries.includes(segment)) {
      const caseInsensitive = entries.find((e) => e.toLowerCase() === segment.toLowerCase());
      return {
        ok: false,
        reason: caseInsensitive
          ? `wrong casing: "${segment}" should be "${caseInsensitive}"`
          : `missing: "${segment}"`,
      };
    }
    current = path.join(current, segment);
  }
  return {ok: true};
};

/** Find the import specifiers in a source file. */
const findImports = (src) => {
  const out = [];
  const importRe = /from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = importRe.exec(src))) out.push(m[1]);
  const requireRe = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = requireRe.exec(src))) out.push(m[1]);
  return out;
};

/** Find staticFile(...) arguments. */
const findStaticFiles = (src) => {
  const out = [];
  const re = /staticFile\(\s*[`'"]([^`'"]+)[`'"]\s*\)/g;
  let m;
  while ((m = re.exec(src))) out.push(m[1]);
  return out;
};

/* ── 1. relative imports ─────────────────────────────────────────────────── */

let importCount = 0;
for (const dir of ROOTS) {
  for (const file of walk(path.join(ROOT, dir))) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);

    for (const specifier of findImports(src)) {
      if (!specifier.startsWith('.')) continue; // package import
      importCount++;

      const baseDir = path.dirname(file);
      const hasExt = /\.(tsx?|jsx?|json)$/.test(specifier);

      // Try the literal path first, then with each known extension.
      const candidates = hasExt ? [specifier] : [specifier, ...EXTENSIONS.map((e) => specifier + e)];

      let resolved = null;
      let lastReason = 'not found';
      for (const candidate of candidates) {
        const check = resolvesExactly(baseDir, candidate);
        if (check.ok) {
          resolved = candidate;
          break;
        }
        lastReason = check.reason;
      }

      if (!resolved) {
        problems.push(`${rel}: import "${specifier}" — ${lastReason}`);
      }
    }
  }
}

/* ── 2. staticFile(...) paths ────────────────────────────────────────────── */

let staticCount = 0;
for (const dir of ROOTS) {
  for (const file of walk(path.join(ROOT, dir))) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);

    for (const p of findStaticFiles(src)) {
      // Skip template literals with interpolation — not statically checkable.
      if (p.includes('${')) continue;
      staticCount++;
      const target = path.join(ROOT, 'public', p);
      if (!fs.existsSync(target)) {
        problems.push(`${rel}: staticFile("${p}") — missing file public/${p}`);
      }
    }
  }
}

/* ── report ──────────────────────────────────────────────────────────────── */

if (problems.length > 0) {
  console.error('\n❌ Import / asset casing check FAILED:\n');
  for (const p of problems) console.error(`   - ${p}`);
  console.error(
    '\nThese break on Linux (case-sensitive filesystem) while working fine on Windows.\n' +
      'Fix the spelling so the path matches the file on disk EXACTLY.\n',
  );
  process.exit(1);
}

console.log(
  `✅ Import / asset casing check passed — ${importCount} relative imports, ` +
    `${staticCount} staticFile paths, all resolved with exact casing.`,
);
