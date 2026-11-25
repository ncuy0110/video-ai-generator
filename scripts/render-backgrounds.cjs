#!/usr/bin/env node
/**
 * scripts/render-backgrounds.cjs
 *
 * Rasterizes the five painted 9:16 backdrops into public/backgrounds/*.png
 * using the project's own Remotion engine (no external image tools needed).
 *
 * Usage:
 *   node scripts/render-backgrounds.cjs
 */

const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'backgrounds');

/** Chrome/Edge already installed on this machine (Remotion's own download failed). */
const BROWSER =
  process.env.REMOTION_BROWSER_EXECUTABLE ??
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const BACKGROUNDS = [
  'rainy_alley_shelter',
  'city_struggle_rain',
  'corp_lobby_exterior',
  'ceo_office_interior',
  'warm_sunrise_city',
];

fs.mkdirSync(OUT_DIR, {recursive: true});

for (const name of BACKGROUNDS) {
  const out = path.join(OUT_DIR, `${name}.png`);
  const comp = `Background-${name.replace(/_/g, '-')}`;
  console.log(`\n🎨 Rendering ${name} ...`);
  try {
    execFileSync(
      'npx',
      [
        'remotion',
        'still',
        comp,
        out,
        `--browser-executable="${BROWSER}"`,
        '--log=error',
      ],
      {cwd: ROOT, stdio: 'inherit', shell: true},
    );
    const size = fs.statSync(out).size;
    console.log(`✅ ${name}.png (${(size / 1024).toFixed(1)} KB)`);
  } catch (err) {
    console.error(`❌ Failed to render ${name}:`, err.message);
    process.exit(1);
  }
}

console.log('\n✅ All backgrounds rendered to public/backgrounds/');
