#!/usr/bin/env node
/**
 * scripts/prep-story.cjs
 *
 * ONE COMMAND for the whole pre-render preparation (refactor/lean-pipeline).
 *
 * Previously "prep" was 4-5 manual steps spread across different notes:
 *   1. measure the narration with ffprobe
 *   2. hand-edit AUDIO_DURATION + TOTAL_DURATION in src/data/storyboard.ts
 *   3. node scripts/verify-backgrounds.cjs --check
 *   4. npx tsc --noEmit
 *
 * `npm run prep` now does all of it, in order, and fails loudly on the first
 * problem. It NEVER deletes the cache during a normal run — use
 * `npm run clean:cache` for that (see SKILL.md).
 *
 * ── DURATION CONTRACT ───────────────────────────────────────────────────────
 * `AUDIO_DURATION` is the NARRATION length, NOT the mixed length.
 *
 *   narration            = 43.68s   (public/audio_banh_mi.mp3)
 *   mixed (narration+BGM) = 45.18s   (public/audio_banh_mi_mixed.mp3)
 *   TAIL                 =  1.50s   (BGM fade-out after the last word)
 *   TOTAL_DURATION       = ceil((AUDIO_DURATION + TAIL) * 30) = 1356 frames
 *
 * Measuring the MIXED file would double-count the tail (45.18 + 1.5), which
 * left ~1.5s of silent dead air at the end of the video.
 *
 * Usage:
 *   node scripts/prep-story.cjs [narrationAudioFile]
 *
 * Default narration file: public/audio_banh_mi.mp3
 */

const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'src', 'data', 'storyboard.ts');

/** The NARRATION file — the source of truth for the timeline length. */
const NARRATION = process.argv[2] || 'public/audio_banh_mi.mp3';
const narrationPath = path.join(ROOT, NARRATION);

const step = (n, msg) => console.log(`\n[${n}/4] ${msg}`);
const ok = (msg) => console.log(`   ✅ ${msg}`);
const fail = (msg) => {
  console.error(`   ❌ ${msg}`);
  process.exit(1);
};

const measure = (file) => {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    {encoding: 'utf8', shell: true},
  );
  return parseFloat(out.trim());
};

/* ── 1. measure the narration ────────────────────────────────────────────── */

step(1, 'Measuring the narration audio with ffprobe…');

if (!fs.existsSync(narrationPath)) {
  fail(
    `Narration audio not found: ${NARRATION}\n` +
      `   Fix: generate it (node scripts/generate-voice.cjs <story-slug>) ` +
      `and mix the BGM (node scripts/mix-bgm.cjs <voice.mp3> <bgm.mp3> <out.mp3> -20).`,
  );
}

let duration;
try {
  duration = measure(narrationPath);
} catch (e) {
  fail(
    `ffprobe could not read ${NARRATION}.\n` +
      `   Fix: install ffmpeg (it ships ffprobe) or pass the audio path explicitly.`,
  );
}

if (!Number.isFinite(duration) || duration <= 0) {
  fail(`ffprobe returned an invalid duration for ${NARRATION}: ${duration}`);
}

const FPS = 30;
const TAIL = 1.5;
const totalFrames = Math.ceil((duration + TAIL) * FPS);

console.log(`   narration file     : ${NARRATION}`);
console.log(`   narration duration : ${duration.toFixed(3)}s`);
console.log(`   tail               : ${TAIL}s`);
console.log(`   TOTAL_DURATION     : ${totalFrames} frames (${(totalFrames / FPS).toFixed(2)}s)`);

/* ── 2. sanity-check the mixed audio (narration + BGM) ───────────────────── */

step(2, 'Checking the mixed narration+BGM track…');

const MIXED = 'public/audio_banh_mi_mixed.mp3';
const mixedPath = path.join(ROOT, MIXED);
if (fs.existsSync(mixedPath)) {
  try {
    const mixedDur = measure(mixedPath);
    const expected = duration + TAIL;
    const drift = Math.abs(mixedDur - expected);
    console.log(`   mixed duration     : ${mixedDur.toFixed(3)}s (expected ≈ ${expected.toFixed(3)}s)`);
    if (drift > 0.6) {
      fail(
        `The mixed track (${mixedDur.toFixed(3)}s) does not match narration + tail ` +
          `(${expected.toFixed(3)}s).\n` +
          `   Fix: re-mix the BGM (node scripts/mix-bgm.cjs <voice.mp3> <bgm.mp3> ${MIXED} -20) ` +
          `so the video ends cleanly on the last spoken word.`,
      );
    }
    ok('Mixed track length is consistent with the narration.');
  } catch (e) {
    console.log('   (could not read the mixed track — skipping the length check)');
  }
} else {
  console.log(`   (no ${MIXED} yet — run scripts/mix-bgm.cjs to add the BGM)`);
}

/* ── 3. write the duration back into the storyboard ──────────────────────── */

step(3, 'Syncing AUDIO_DURATION / TOTAL_DURATION in src/data/storyboard.ts…');

const src = fs.readFileSync(DATA_FILE, 'utf8');

const newAudio = duration.toFixed(2);
const newTotal = totalFrames;

const src2 = src.replace(
  /export const AUDIO_DURATION = [\d.]+;/,
  `export const AUDIO_DURATION = ${newAudio}; // narration length, measured by ffprobe on ${NARRATION}`,
);

if (src2 === src) {
  fail('Could not find `export const AUDIO_DURATION = ...` in src/data/storyboard.ts');
}

const src3 = src2.replace(
  /export const TOTAL_DURATION = Math\.ceil\(\(AUDIO_DURATION \+ TAIL\) \* FPS\);(.*)/,
  `export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS); // ${newTotal}`,
);

fs.writeFileSync(DATA_FILE, src3, 'utf8');
ok(`AUDIO_DURATION = ${newAudio}, TOTAL_DURATION = ${newTotal}`);

/* ── 4. verify the backgrounds + typecheck ───────────────────────────────── */

step(4, 'Verifying backgrounds, imports, fonts and running the typecheck…');

/** Run a verification script and fail loudly with an actionable message. */
const runCheck = (script, okMsg, failMsg, args = []) => {
  try {
    execFileSync('node', [path.join(__dirname, script), ...args], {
      cwd: ROOT,
      stdio: 'inherit',
      shell: true,
    });
    ok(okMsg);
  } catch (e) {
    fail(failMsg);
  }
};

runCheck(
  'verify-backgrounds.cjs',
  'All story backgrounds are present.',
  'Background verification failed (see above).\n' +
    '   Fix: render the missing PNG (node scripts/render-backgrounds.cjs) — ' +
    'never let a scene fall back to another story\'s set.',
  ['--check'],
);

runCheck(
  'verify-imports.cjs',
  'All imports and staticFile paths resolve with the exact on-disk casing.',
  'Import / asset casing check FAILED (see above).\n' +
    '   Fix: match the import path to the file name on disk EXACTLY.\n' +
    '   Windows is case-insensitive, Linux is not — this breaks only on Linux.',
);

runCheck(
  'verify-no-secrets.cjs',
  'No hardcoded secrets in the working tree.',
  'Secret leak check FAILED (see above).\n' +
    '   Fix: move the value into .env (git-ignored) and read it via process.env.\n' +
    '   If a real key was already committed, ROTATE it — the git history keeps it.',
);

runCheck(
  'verify-orphans.cjs',
  'No orphan source files.',
  'Orphan source files found (see above).\n' +
    '   Fix: delete the dead modules, or wire them in. Dead code still compiles\n' +
    '   and still lints clean — it only rots.',
);

runCheck(
  'verify-fonts.cjs',
  'The bundled font covers the full Vietnamese alphabet.',
  'Vietnamese font coverage check FAILED (see above).\n' +
    '   Fix: bundle a font with full Vietnamese support in src/fonts/ and declare it with @font-face.',
);

try {
  execFileSync('npx', ['tsc', '--noEmit'], {cwd: ROOT, stdio: 'inherit', shell: true});
  ok('Typecheck clean (npx tsc --noEmit).');
} catch (e) {
  fail('Typecheck FAILED (see above). Fix the storyboard data before rendering.');
}

console.log('\n✅ prep complete — next: `npm run check:grid && npm run check:geometry`.\n');
