const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const src = path.join(ROOT, 'out', 'preview_grid.png');
const outDir = path.join(ROOT, 'out', 'checks', 'grid');
fs.mkdirSync(outDir, {recursive: true});
const W = 540;
const H = 960;
for (let i = 0; i < 9; i++) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const out = path.join(outDir, `cell_${i}.png`);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', src, '-vf', `crop=${W}:${H}:${col * W}:${row * H}`, out, '-loglevel', 'error'],
    {cwd: ROOT, shell: true},
  );
  console.log('cell', i, '->', path.relative(ROOT, out));
}
