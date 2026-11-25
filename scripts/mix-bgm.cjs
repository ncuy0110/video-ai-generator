#!/usr/bin/env node
/**
 * scripts/mix-bgm.cjs
 *
 * Mixes the narration with a background music track for a story.
 *
 * HARD RULE (SKILL.md Section 5 / rule 4): a story MUST ship a soft,
 * mood-matched background music track mixed ~-20dB UNDER the narration with a
 * fade-out, so the video never ends on dead silence. The Vietnamese neural
 * TTS narration must stay clear and dominant.
 *
 * DURATION RULE (SKILL.md Section 1 / rule 5): the narration length is the
 * source of truth for the video length —
 *     durationInFrames = Math.ceil((audioDuration + 1.5) * fps)
 * where `audioDuration` is the NARRATION length (measured with ffprobe), so
 * the video ends 1–1.5s after the final spoken word.
 *
 * Usage:
 *   node scripts/mix-bgm.cjs <narration.mp3> <bgm.mp3> <out.mp3> [bgmGainDb]
 *
 * Example:
 *   node scripts/mix-bgm.cjs stories/banh-mi-trong-mua/voice/audio.mp3 \
 *     stories/banh-mi-trong-mua/bgm/bgm.mp3 \
 *     public/audio/banh-mi-trong-mua.mp3 -20
 *
 * NOTE: `npm run prep` already builds this mixed track automatically from the
 * story-owned sources. This script stays available for one-off re-mixes.
 */

const {execFileSync} = require('child_process');
const fs = require('fs');
const path = require('path');
const {run} = require('./run-cli.cjs');

const ROOT = path.join(__dirname, '..');

const [, , narrationArg, bgmArg, outArg, gainArg] = process.argv;

if (!narrationArg || !bgmArg || !outArg) {
  console.error(
    'Usage: node scripts/mix-bgm.cjs <narration.mp3> <bgm.mp3> <out.mp3> [bgmGainDb]',
  );
  process.exit(1);
}

const narration = path.resolve(ROOT, narrationArg);
const bgm = path.resolve(ROOT, bgmArg);
const out = path.resolve(ROOT, outArg);

/** BGM level under the narration. -20dB ~= 10% amplitude. */
const bgmGainDb = gainArg ? parseFloat(gainArg) : -20;

/** Grace tail after the last spoken word (seconds). */
const TAIL = 1.5;

/** Fade-out length for the BGM at the very end (seconds). */
const FADE = 2.0;

for (const f of [narration, bgm]) {
  if (!fs.existsSync(f)) {
    console.error(`❌ Input not found: ${path.relative(ROOT, f)}`);
    process.exit(1);
  }
}

/** Probe duration in seconds via ffprobe. */
const durationOf = (file) => {
  const outStr = run(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    {encoding: 'utf8'},
  ).trim();
  const d = parseFloat(outStr);
  if (!Number.isFinite(d)) throw new Error(`Could not parse duration of ${file}: ${outStr}`);
  return d;
};

const narrationDur = durationOf(narration);
const bgmDur = durationOf(bgm);
const totalDur = narrationDur + TAIL;

console.log(`🎵 Narration : ${narrationDur.toFixed(3)}s`);
console.log(`🎵 BGM       : ${bgmDur.toFixed(3)}s (gain ${bgmGainDb}dB)`);
console.log(`🎵 Output    : ${totalDur.toFixed(3)}s  (narration + ${TAIL}s tail)`);

fs.mkdirSync(path.dirname(out), {recursive: true});

/**
 * Filter graph:
 *   [0] narration — passed through untouched (it is the loudest signal)
 *   [1] bgm       — trimmed to totalDur, faded out over the last FADE seconds,
 *                  then attenuated by bgmGainDb
 *   amix        — sum with normalize=0 so the narration keeps its own level
 *                  instead of being renormalized down by the sum.
 */
const filter = [
  `[1:a]atrim=0:${totalDur.toFixed(3)},asetpts=N/SR/TB,` +
    `afade=t=out:st=${Math.max(0, totalDur - FADE).toFixed(3)}:d=${FADE},` +
    `volume=${bgmGainDb}dB[bgm]`,
  `[0:a][bgm]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0[out]`,
].join(';');

try {
  run(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-i', narration,
      '-i', bgm,
      '-filter_complex', filter,
      '-map', '[out]',
      '-c:a', 'libmp3lame',
      '-q:a', '2',
      out,
    ],
    {cwd: ROOT, stdio: 'inherit'},
  );
} catch (err) {
  console.error('❌ ffmpeg mix failed:', err.message);
  process.exit(1);
}

const finalDur = durationOf(out);
console.log(`✅ Wrote ${path.relative(ROOT, out)} — ${finalDur.toFixed(3)}s`);
console.log(
  `   → durationInFrames = Math.ceil(${finalDur.toFixed(3)} * 30) = ${Math.ceil(finalDur * 30)}`,
);
