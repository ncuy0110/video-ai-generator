#!/usr/bin/env node
/**
 * scripts/render-stills.cjs
 *
 * Renders diagnostic stills for a composition into a folder, so the frames
 * can be inspected before committing to a full video render.
 *
 * Usage:
 *   node scripts/render-stills.cjs MainVideo out/checks/bread_v2 90 240 330 ...
 *     (arguments after the folder are frame numbers; "last" renders the
 *      last frame of the composition)
 */

const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BROWSER =
  process.env.REMOTION_BROWSER_EXECUTABLE ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const composition = process.argv[2] || 'MainVideo';
const outDir = path.resolve(ROOT, process.argv[3] || 'out/checks');
const frameArgs = process.argv.slice(4);

fs.mkdirSync(outDir, {recursive: true});

const render = (frame, name) => {
  const out = path.join(outDir, `${name}.png`);
  console.log(`📸 ${name}`);
  execFileSync(
    'npx',
    [
      'remotion',
      'still',
      composition,
      out,
      `--frame=${frame}`,
      `--browser-executable="${BROWSER}"`,
      '--log=error',
    ],
    {cwd: ROOT, stdio: 'inherit', shell: true},
  );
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
