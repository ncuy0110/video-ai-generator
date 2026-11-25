#!/usr/bin/env node
/**
 * scripts/verify-no-secrets.cjs
 *
 * Secret-leak gate.
 *
 * A committed API key is unrecoverable once pushed: the history keeps it
 * forever, and rotating the key is the only remedy. This gate fails the
 * build when a credential-looking value shows up in a tracked file.
 *
 * It looks for:
 *   - `ELEVENLABS_API_KEY=<something>` / `GEMINI_API_KEY=<something>` with a
 *     non-empty value (the .env.example template must stay empty),
 *   - `sk-...` / `sk_...` OpenAI-style keys,
 *   - long high-entropy blobs assigned to a key/token/secret variable,
 *   - the literal `xi-api-key` header with an inline value.
 *
 * Usage:  node scripts/verify-no-secrets.cjs
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/** Files that are legitimately allowed to contain a value. */
const ALLOWLIST = new Set(['.env', '.env.local']);

/** The gate itself contains the patterns it searches for — skip it. */
const SELF = path.join(__dirname, 'verify-no-secrets.cjs');

/** Text files we scan. */
const TEXT_EXT = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs', '.json', '.md', '.txt',
  '.yml', '.yaml', '.css', '.html', '.py', '.sh', '.example',
]);

/** A credential-ish assignment: NAME = "value" where NAME looks secret. */
const SECRET_ASSIGNMENT =
  /(ELEVENLABS_API_KEY|GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|AWS_SECRET_ACCESS_KEY|SECRET_KEY|API_KEY|ACCESS_TOKEN)\s*=\s*([^\s"'#]+)/gi;

/** Vendor key shapes. */
const KEY_SHAPES = [
  /\bsk-[A-Za-z0-9]{20,}\b/g,
  /\bsk_[A-Za-z0-9]{20,}\b/g,
  /\bghp_[A-Za-z0-9]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bAIza[0-9A-Za-z_-]{35}\b/g,
];

/** An `xi-api-key` header with an inline value. */
const INLINE_HEADER = /xi-api-key['"]?\s*[:=]\s*['"][A-Za-z0-9]{16,}['"]/gi;

/** Recursively collect files under a directory. */
const walk = (dir, acc = []) => {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', 'out', 'build', '.remotion'].includes(entry.name)) continue;
      walk(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
};

const files = walk(ROOT);
const problems = [];

for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  if (ALLOWLIST.has(rel)) continue;
  if (path.resolve(file) === SELF) continue;

  const base = path.basename(file);
  if (base.startsWith('.env')) {
    // `.env.example` and friends: values MUST be empty.
    const src = fs.readFileSync(file, 'utf8');
    for (const line of src.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq === -1) continue;
      const value = t.slice(eq + 1).trim();
      if (value) {
        problems.push(`${rel}: the template variable "${t.slice(0, eq).trim()}" has a non-empty value`);
      }
    }
    continue;
  }

  const ext = path.extname(file).toLowerCase();
  if (!TEXT_EXT.has(ext)) continue;

  const src = fs.readFileSync(file, 'utf8');
  if (src.length > 2_000_000) continue; // skip huge generated blobs

  for (const m of src.matchAll(SECRET_ASSIGNMENT)) {
    const name = m[1];
    const value = m[2];
    // Placeholders are fine: "<your-key>", "your-key-here", "changeme".
    const isPlaceholder = /^<.*>$|^your[-_].*|^changeme$|^\$\{.*\}$|^\.\.\.$/i.test(value);
    if (isPlaceholder) continue;
    problems.push(`${rel}: ${name} is assigned a literal value — use process.env instead`);
  }

  for (const shape of KEY_SHAPES) {
    for (const m of src.matchAll(shape)) {
      problems.push(`${rel}: contains a credential-shaped string (${m[0].slice(0, 8)}…)`);
    }
  }

  for (const m of src.matchAll(INLINE_HEADER)) {
    problems.push(`${rel}: contains an inline api-key header value`);
  }
}

if (problems.length > 0) {
  console.error('\n❌ Secret leak check FAILED:\n');
  for (const p of problems) console.error(`   - ${p}`);
  console.error(
    '\nMove the value into .env (git-ignored) and read it with process.env.\n' +
      'If a real key was already committed, ROTATE it — the git history keeps it.\n',
  );
  process.exit(1);
}

console.log(`✅ No hardcoded secrets — scanned ${files.length} files.`);
