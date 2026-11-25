#!/usr/bin/env node
/**
 * scripts/run-cli.cjs
 *
 * Cross-platform child-process launcher.
 *
 * WHY THIS EXISTS:
 * Several scripts called `execFileSync('npx', [...], {shell: true})` to make
 * `npx` work on Windows. That works, but `shell: true` means the arguments
 * are re-parsed by the shell, so a path containing a space (or any shell
 * metacharacter) breaks — and the behaviour differs between `cmd.exe`,
 * PowerShell and `sh`.
 *
 * ── THE PLATFORM RULE ───────────────────────────────────────────────────────
 *   Linux / macOS : spawn the binary directly, NO shell at all.
 *   Windows       : `npx` / `npm` / `yarn` / `pnpm` are `.cmd` batch files.
 *                   Node cannot spawn a `.cmd` without a shell (EINVAL), so
 *                   they go through `cmd.exe /d /s /c` with a properly quoted
 *                   command line. Everything else (ffmpeg, ffprobe, node) is
 *                   a real `.exe` and is spawned directly.
 *
 * So the ONLY shell in the whole project is `cmd.exe`, it is used ONLY on
 * Windows, and it is never reached on Linux.
 */

const {execFileSync} = require('child_process');

/** Batch-file shims that need the Windows command interpreter. */
const WINDOWS_SHIMS = new Set(['npx', 'npm', 'yarn', 'pnpm']);

/**
 * Quote an argument for the Windows command line.
 *
 * The rules come from `cmd.exe`'s parsing: the argument must survive the
 * round-trip through the shell, so spaces are wrapped in double quotes and
 * any embedded quote is escaped.
 */
const quoteForCmd = (arg) => {
  const value = String(arg);
  if (!/[\s"^&|<>()%!]/.test(value)) return value;
  return `"${value.replace(/"/g, '\\"')}"`;
};

/**
 * Resolve the platform-correct executable name.
 * @param {string} cmd  e.g. 'npx', 'ffmpeg', 'ffprobe'
 */
const resolveBin = (cmd) => {
  if (process.platform !== 'win32') return cmd;
  if (WINDOWS_SHIMS.has(cmd)) return `${cmd}.cmd`;
  return cmd.endsWith('.exe') ? cmd : `${cmd}.exe`;
};

/**
 * Run a CLI tool synchronously.
 *
 * @param {string} cmd
 * @param {string[]} args
 * @param {object} [options]
 * @returns {string|Buffer|null} stdout (null when `stdio: 'inherit'` is used)
 */
const run = (cmd, args = [], options = {}) => {
  const {encoding, ...rest} = options;
  const opts = {cwd: process.cwd(), ...rest};
  // `encoding` and `stdio: 'inherit'` are mutually exclusive in Node: when the
  // child inherits the parent's streams there is no pipe to encode.
  if (rest.stdio !== 'inherit') opts.encoding = encoding ?? 'utf8';

  const needsCmd =
    process.platform === 'win32' && WINDOWS_SHIMS.has(cmd);

  if (!needsCmd) {
    return execFileSync(resolveBin(cmd), args, opts);
  }

  // Windows: go through cmd.exe, with every argument quoted for the shell.
  const line = [cmd, ...args].map(quoteForCmd).join(' ');
  return execFileSync(
    process.env.ComSpec || 'cmd.exe',
    ['/d', '/s', '/c', line],
    opts,
  );
};

/**
 * Run a CLI tool and return its trimmed stdout (empty string on failure).
 * @param {string} cmd
 * @param {string[]} args
 * @param {object} [options]
 */
const tryRun = (cmd, args = [], options = {}) => {
  try {
    const out = run(cmd, args, options);
    return out === null ? '' : String(out).trim();
  } catch {
    return '';
  }
};

module.exports = {run, tryRun, resolveBin, quoteForCmd};
