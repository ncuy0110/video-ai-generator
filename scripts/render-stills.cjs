#!/usr/bin/env node
/**
 * scripts/render-stills.cjs
 *
 * Renders diagnostic stills for a composition into a folder, so the frames
 * can be inspected before committing to a full video render.
 *
 * Usage:
 *   node scripts/render-stills.cjs MainVideo out/checks/bread_v2 90 240 330 ...
    10| *     (arguments after the folder are frame numbers; "last" renders the
 *      last frame of the composition)
 *
 * PLATFORM NOTES: this script is OS-agnostic. The browser is resolved by
 * Remotion itself (Chrome Headless Shell on Linux); if you must point at a
 * specific binary, set REMOTION_BROWSER_EXECUTABLE in the environment.
 */

const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

/** Optional override — when unset, Remotion picks the browser itself. */
const BROWSER = process.env.REMOTION_BROWSER_EXECUTABLE;

const composition = process.argv[2] || 'MainVideo';
const outDir = path.resolve(ROOT, process.argv[3] || 'out/checks');
const frameArgs = process.argv.slice(4);

fs.mkdirSync(outDir, {recursive: true});

const render = (frame, name) => {
    const out = path.join(outDir, `${name}.png`);
  console.log(`📸 ${name}`);
  const args = ['remotion', 'still', composition, out, `--frame=${frame}`];
  if (BROWSER) args.push(`--browser-executable="${BROWSER}"`);
  args.push('--log=error');
  execFileSync('npx', args, {cwd: ROOT, stdio: 'inherit', shell: true});
};

for (const arg of frameArgs) {
  if (arg === 'last') {
    render('last', 'last');
  } else {
    const f = Number(arg);
    const secs = (f / 30).toFixed(2).padStart(5, '0');
    render(f, `f${String(f).padStart(5, '0')}_${secs}s`);
  }
}

console.log(`\n✅ Stills written to ${path.relative(ROOT, outDir)}`);
