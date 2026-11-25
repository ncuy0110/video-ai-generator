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
 * ── AUDIO LAYOUT (story-owned) ───────────────────────────────────────────────
 * Every asset a story needs lives INSIDE the story folder:
 *
 *   stories/<slug>/voice/audio.mp3   narration   (tracked in git)
 *   stories/<slug>/bgm/bgm.mp3       background  (tracked in git)
 *   public/audio/<slug>.mp3          mixed track (generated, git-ignored)
 *
 * The mixed track is what Remotion plays. It is produced here from the two
 * tracked sources, so a fresh clone can render without any manual copying and
 * without a demo file lying around in public/.
 *
 * ── DURATION CONTRACT ───────────────────────────────────────────────────────
 * `AUDIO_DURATION` is the NARRATION length, NOT the mixed length.
 *
 *   narration            = 43.68s   (stories/banh-mi-trong-mua/voice/audio.mp3)
 *   mixed (narration+BGM) = 45.18s   (public/audio/banh-mi-trong-mua.mp3)
 *   TAIL                 =  1.50s   (BGM fade-out after the last word)
 *   TOTAL_DURATION       = ceil((AUDIO_DURATION + TAIL) * 30) = 1356 frames
 *
 * Measuring the MIXED file would double-count the tail (45.18 + 1.5), which
 * left ~1.5s of silent dead air at the end of the video.
 *
 * Usage:
 *   node scripts/prep-story.cjs [storySlug]
 *
 * Default story: $ACTIVE_STORY, or 'banh-mi-trong-mua'.
 */

const fs = require('fs');
const path = require('path');
const {run} = require('./run-cli.cjs');

const ROOT = path.join(__dirname, '..');
const STORIES_DIR = path.join(ROOT, 'stories');
const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const DATA_FILE = path.join(ROOT, 'src', 'data', 'storyboard.ts');

const DEFAULT_STORY = 'banh-mi-trong-mua';
const storySlug = process.argv[2] || process.env.ACTIVE_STORY || DEFAULT_STORY;

const STORY_DIR = path.join(STORIES_DIR, storySlug);
const STORY_FILE = path.join(STORY_DIR, 'storyboard.ts');
const NARRATION = path.join(STORY_DIR, 'voice', 'audio.mp3');
const BGM = path.join(STORY_DIR, 'bgm', 'bgm.mp3');
const MIXED = path.join(PUBLIC_AUDIO_DIR, `${storySlug}.mp3`);

/** Grace tail after the last spoken word (seconds). */
const TAIL = 1.5;
/** BGM level under the narration (dB). */
const BGM_DB = -20;
/** Fade-out length for the BGM at the very end (seconds). */
const FADE = 2.0;
/** Frames per second. */
const FPS = 30;

let stepNumber = 0;
const step = (msg) => console.log(`\n[${++stepNumber}/6] ${msg}`);
const ok = (msg) => console.log(`   ✅ ${msg}`);
const info = (msg) => console.log(`   ${msg}`);
const fail = (msg) => {
  console.error(`   ❌ ${msg}`);
  process.exit(1);
};

/** Probe a media duration in seconds via ffprobe. */
const measure = (file) => {
  const out = run(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    {encoding: 'utf8'},
  );
  return parseFloat(String(out).trim());
};

/* ── 1. resolve the story ─────────────────────────────────────────────────── */

step(`Resolving story "${storySlug}"…`);

if (!fs.existsSync(STORY_DIR)) {
  fail(
    `Story folder not found: ${path.relative(ROOT, STORY_DIR)}\n` +
      `   Fix: use one of the existing stories, or create the folder with a\n` +
      `         storyboard.ts + voice/audio.mp3.`,
  );
}
if (!fs.existsSync(STORY_FILE)) {
  fail(
    `Storyboard not found: ${path.relative(ROOT, STORY_FILE)}\n` +
      `   Fix: every story needs a storyboard.ts in its own folder.`,
  );
}
ok(`Story: ${storySlug}`);

/* ── 2. validate the frozen-engine schema ────────────────────────────────── */
/**
 * The engine is FROZEN and every storyboard uses the same schema:
 *   - every scene has a `layout: 'solo_center' | 'two_shot' | 'desk_interview'`
 *   - every actor has a `look` object, and NO pixel coordinates
 *
 * An old storyboard that still uses `who: 'protagonist'` / `groundY: 1510`
 * would compile but render garbage. This therefore validates the schema
 * before anything is written and fails loudly with a migration hint.
 */
const VALID_LAYOUTS = ['solo_center', 'two_shot', 'desk_interview'];

const validateSchema = (source) => {
  const problems = [];

  if (!/layout:\s*'(solo_center|two_shot|desk_interview)'/.test(source)) {
    problems.push(
      'no scene declares a `layout: "solo_center" | "two_shot" | "desk_interview"`',
    );
  }
  if (/\bwho:\s*'/.test(source)) {
    problems.push("scenes still use `who: '...'` — the frozen engine has no `who` field");
  }
  if (/\bgroundY:\s*\d/.test(source)) {
    problems.push(
      'scenes still hardcode `groundY: <number>` — positions now come from the LAYOUT PRESET',
    );
  }
  if (/\bx:\s*\d/.test(source)) {
    problems.push(
      'scenes still hardcode `x: <number>` — positions now come from the LAYOUT PRESET',
    );
  }
  // The `look` may be an inline object OR a reference to a named LOOK const
  // (the frozen-engine convention: `look: STUDENT_LOOK`).
  if (!/\blook:\s*\{/.test(source) && !/\blook:\s*[A-Z][A-Za-z0-9_]*\b/.test(source)) {
    problems.push(
      'actors have no `look` — use `look: { hairStyle, hairColor, shirtColor, outfit }` ' +
        'or a named LOOK const',
    );
  }

  return problems;
};

/* ── 3. measure the narration ────────────────────────────────────────────── */

const schemaProblems = validateSchema(fs.readFileSync(STORY_FILE, 'utf8'));
if (schemaProblems.length > 0) {
  console.error(`\n❌ Story schema check FAILED for \`${storySlug}\`:`);
  for (const p of schemaProblems) console.error(`   - ${p}`);
  console.error(
    '\nFix: migrate this story to the frozen-engine schema — each scene picks a\n' +
      'layout preset, each actor declares only its LOOK / POSE / FACING / PROP.\n' +
      `Valid layouts: ${VALID_LAYOUTS.join(', ')}\n`,
  );
  process.exit(1);
}
ok('Storyboard matches the frozen-engine schema.');

step('Measuring the narration audio with ffprobe…');

if (!fs.existsSync(NARRATION)) {
  fail(
    `Narration audio not found: ${path.relative(ROOT, NARRATION)}\n` +
      `   Fix: generate it (node scripts/generate-voice.cjs ${storySlug}).`,
  );
}

let duration;
try {
  duration = measure(NARRATION);
} catch (e) {
  fail(
    `ffprobe could not read ${path.relative(ROOT, NARRATION)}.\n` +
      `   Fix: install ffmpeg (it ships ffprobe).`,
  );
}

if (!Number.isFinite(duration) || duration <= 0) {
  fail(`ffprobe returned an invalid duration for the narration: ${duration}`);
}

const totalFrames = Math.ceil((duration + TAIL) * FPS);

info(`narration file     : ${path.relative(ROOT, NARRATION)}`);
info(`narration duration : ${duration.toFixed(3)}s`);
info(`tail               : ${TAIL}s`);
info(`TOTAL_DURATION     : ${totalFrames} frames (${(totalFrames / FPS).toFixed(2)}s)`);

/* ── 3. build the mixed track ────────────────────────────────────────────── */

step('Building the mixed narration+BGM track…');

fs.mkdirSync(PUBLIC_AUDIO_DIR, {recursive: true});

if (fs.existsSync(BGM)) {
  const filter = [
    `[1:a]atrim=0:${(duration + TAIL).toFixed(3)},asetpts=N/SR/TB,` +
      `afade=t=out:st=${Math.max(0, duration + TAIL - FADE).toFixed(3)}:d=${FADE},` +
      `volume=${BGM_DB}dB[bgm]`,
    `[0:a][bgm]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0[out]`,
  ].join(';');

  try {
    run(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel', 'error',
        '-i', NARRATION,
        '-i', BGM,
        '-filter_complex', filter,
        '-map', '[out]',
        '-c:a', 'libmp3lame',
        '-q:a', '2',
        MIXED,
      ],
      {cwd: ROOT},
    );
  } catch (e) {
    fail(`ffmpeg could not mix the BGM: ${e.message}`);
  }
  ok(`Mixed track written to ${path.relative(ROOT, MIXED)}`);
} else {
  // No BGM for this story yet — the narration alone is a valid mixed track.
  fs.copyFileSync(NARRATION, MIXED);
  info(`No ${path.relative(ROOT, BGM)} — using the bare narration as the mix.`);
}

try {
  const mixedDur = measure(MIXED);
  const expected = duration + TAIL;
  const drift = Math.abs(mixedDur - expected);
  info(`mixed duration     : ${mixedDur.toFixed(3)}s (expected ≈ ${expected.toFixed(3)}s)`);
  if (drift > 0.6) {
    fail(
      `The mixed track (${mixedDur.toFixed(3)}s) does not match narration + tail ` +
        `(${expected.toFixed(3)}s). The video would end on dead air.`,
    );
  }
  ok('Mixed track length is consistent with the narration.');
} catch (e) {
  fail(`ffprobe could not read the mixed track: ${e.message}`);
}

/* ── 4. sync the duration into the storyboard ─────────────────────────────── */

step('Syncing AUDIO_DURATION / TOTAL_DURATION into the storyboard…');

/**
 * Rewrite the whole duration block so the result is canonical and idempotent.
 *
 * The block is three exports that must stay together:
 *   AUDIO_DURATION  — the narration length in seconds (measured by ffprobe)
 *   TAIL            — the grace tail after the last spoken word
 *   TOTAL_DURATION  — the frame count derived from the two above
 *
 * They are written as ONE contiguous block because the derivation order
 * matters (TypeScript needs `AUDIO_DURATION` and `TAIL` declared before
 * `TOTAL_DURATION` uses them), and because rewriting the whole block keeps
 * repeated `npm run prep` runs from stacking up stale trailing comments.
 */
const DURATION_BLOCK = [
  '/** Exact narration length in seconds, measured with ffprobe. */',
  `export const AUDIO_DURATION = ${duration.toFixed(2)}; // narration length, measured by ffprobe on stories/${storySlug}/voice/audio.mp3`,
  '/** Grace tail after the last spoken word. */',
  `export const TAIL = ${TAIL};`,
  '/** Total duration in frames — no 15-second dead-air tail. */',
  `export const TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS); // ${totalFrames}`,
].join('\n');

/**
 * Remove every existing duration declaration (and its doc comment), then
 * insert the canonical block right after the `export const H = ...;` anchor.
 *
 * WHY THIS IS LINE-BASED: the doc comment of an export sits on the line ABOVE
 * it, but a previous run of this script may have left a stale comment block
 * where the declarations used to be. A regex over the whole text cannot tell
 * the two cases apart, so the region is resolved by LINE INDEX: every line
 * that belongs to the duration block is collected and removed, then the
 * canonical block is written back in one piece.
 */
const DURATION_EXPORTS = ['AUDIO_DURATION', 'TAIL', 'TOTAL_DURATION'];

const applyDurationBlock = (source) => {
  const lines = source.split('\n');
  const drop = new Set();

  for (const name of DURATION_EXPORTS) {
    const declRe = new RegExp(`^export const ${name} =`);
    for (let i = 0; i < lines.length; i++) {
      if (!declRe.test(lines[i])) continue;
      drop.add(i);
      // The doc comment sits on the line above.
      if (i > 0 && /^\/\*\*/.test(lines[i - 1])) drop.add(i - 1);
    }
  }

  // Any leftover doc comment that mentions the duration block but sits
  // BELOW the last declaration is stale — remove it too.
  let lastDecl = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^export const (AUDIO_DURATION|TAIL|TOTAL_DURATION) =/.test(lines[i])) lastDecl = i;
  }
  if (lastDecl >= 0) {
    for (let i = lastDecl + 1; i < lines.length; i++) {
      if (lines[i].trim() === '') continue;
      if (/^\/\*\*[^\n]*(duration|tail|narration|frames)[^\n]*\*\/$/i.test(lines[i])) {
        drop.add(i);
        continue;
      }
      break;
    }
  }

  const kept = lines.filter((_, i) => !drop.has(i)).join('\n').replace(/\n{3,}/g, '\n\n');

  const anchorRe = /^export const H =[^\n]*;$/m;
  if (!anchorRe.test(kept)) {
    throw new Error(
      'Could not find the "export const H = ...;" anchor in the storyboard — ' +
        'add it so the duration exports can be inserted automatically.',
    );
  }
  return kept.replace(anchorRe, `$&\n\n${DURATION_BLOCK}`);
};

let storySrc;
try {
  storySrc = applyDurationBlock(fs.readFileSync(STORY_FILE, 'utf8'));
} catch (e) {
  fail(e.message);
}

// The mixed track path the renderer will play (`audioSrc` is a property of
// the storyboard object, not a standalone export).
const mixedUrl = `audio/${storySlug}.mp3`;
const audioSrcRe = /(audioSrc:\s*)'[^']*'/;
if (!audioSrcRe.test(storySrc)) {
  fail('Could not find the `audioSrc:` field in the storyboard.');
}
storySrc = storySrc.replace(audioSrcRe, `$1'${mixedUrl}'`);
fs.writeFileSync(STORY_FILE, storySrc, 'utf8');

// The active storyboard in src/data is what Remotion bundles.
fs.writeFileSync(DATA_FILE, storySrc, 'utf8');
ok(`AUDIO_DURATION = ${duration.toFixed(2)}, TOTAL_DURATION = ${totalFrames}`);
ok(`src/data/storyboard.ts ← stories/${storySlug}/storyboard.ts`);

/* ── 5. run the quality gates ────────────────────────────────────────────── */

step('Running the quality gates (backgrounds, imports, secrets, orphans, fonts)…');

/** Run a verification script and fail loudly with an actionable message. */
const runCheck = (script, okMsg, failMsg, args = []) => {
  try {
    run('node', [path.join(__dirname, script), ...args], {
      cwd: ROOT,
      stdio: 'inherit',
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
    "never let a scene fall back to another story's set.",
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

/* ── 6. typecheck ────────────────────────────────────────────────────────── */

step('Typechecking…');

try {
  run('npx', ['tsc', '--noEmit'], {cwd: ROOT, stdio: 'inherit'});
  ok('Typecheck clean (npx tsc --noEmit).');
} catch (e) {
  fail('Typecheck FAILED (see above). Fix the storyboard data before rendering.');
}

console.log('\n✅ prep complete — next: `npm run check:grid && npm run check:geometry`.\n');
