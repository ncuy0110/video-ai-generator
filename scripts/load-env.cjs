#!/usr/bin/env node
/**
 * scripts/load-env.cjs
 *
 * Cross-platform .env loader for the Node scripts.
 *
 * WHY THIS EXISTS:
 * Every script used to open `.env` by hand with a regex, which meant:
 *   - the secret had to be present on disk for the script to run at all,
 *   - a real environment variable (the correct way to inject a secret in
 *     CI / Docker / GitHub Actions) was ignored,
 *   - every script re-implemented the parsing.
 *
 * This helper does the standard thing, in precedence order:
 *   1. an already-set `process.env.X` wins (CI, Docker, `export KEY=...`),
 *   2. otherwise the value is read from `.env` in the project root,
 *   3. otherwise it stays undefined and the caller reports a clear error.
 *
 * No dependency: we parse the tiny `KEY=value` subset of the .env format.
 * Works identically on Windows, macOS and Linux.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ENV_FILE = path.join(ROOT, '.env');

/** Parse a .env file into a plain object (ignores comments and blank lines). */
const parseEnvFile = (file) => {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const rawLine of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    // Strip surrounding quotes, if any.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) out[key] = value;
  }
  return out;
};

/**
 * Load `.env` into `process.env` WITHOUT overwriting variables that are
 * already set. Returns the parsed file contents.
 */
const loadEnv = () => {
  const parsed = parseEnvFile(ENV_FILE);
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined || process.env[key] === '') {
      process.env[key] = value;
    }
  }
  return parsed;
};

/**
 * Read a required environment variable, with an actionable error message.
 * @param {string} name
 * @param {string} hint  what to do when it is missing
 */
const requireEnv = (name, hint) => {
  const value = process.env[name];
  if (!value) {
    console.error(
      `❌ Environment variable ${name} is not set.\n` +
        `   Fix: export ${name}=... in your shell, or put ${name}=... in .env\n` +
        `        (see .env.example). ${hint ?? ''}`.trimEnd(),
    );
    process.exit(1);
  }
  return value;
};

module.exports = {loadEnv, requireEnv, parseEnvFile, ENV_FILE, ROOT};
