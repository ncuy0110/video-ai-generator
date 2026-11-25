#!/usr/bin/env node
/**
 * scripts/verify-geometry.cjs
 *
 * AUTOMATED GEOMETRY GATE — the "no more coordinate drift" proof.
 *
 * The frozen engine is supposed to make coordinate bugs impossible. This
 * script proves it on the ACTUAL RENDERED PIXELS, not on the source code.
 *
 * HOW IT WORKS
 * ------------
 * 1. It renders the `PreviewGridTint` composition — the same 3x3 contact
 *    sheet as `PreviewGrid`, except every actor is painted MAGENTA by a
 *    debug filter (see `debugTint` in src/components/characters/StickActor.tsx).
 *
 *    Magenta is used because it appears NOWHERE else in the pipeline: not in
 *    any background, not in the desk wood, not in the skin, not in the
 *    subtitles. So a magenta pixel means, with certainty, "an actor pixel is
 *    here" — no colour heuristics, no false positives.
 *
 * 2. It loads the REAL storyboard data and the REAL camera math to work out
 *    where every safe line (desk surface, shoe line) ends up in each cell
 *    AFTER the camera transform. Comparing against a hardcoded 1480 would be
 *    wrong: a push-in of 1.12 moves the desk surface to frame Y = 1539.
 *
 * THE THREE CHECKS
 * ----------------
 *  1. DESK OCCLUSION — in a desk scene, NO actor pixel may appear below the
 *     (camera-adjusted) desk surface. The desk is an opaque foreground slab
 *     drawn from the surface down to the frame bottom, so a character behind
 *     it must be cut off exactly at the surface.
 *
 *  2. SUBTITLE CLEARANCE — NO actor pixel may appear inside the subtitle
 *     band. Subtitles must never cover a face, chin or neck.
 *
 *  3. FEET ON THE GROUND — in an outdoor scene, the actor's lowest pixel must
 *     land on the (camera-adjusted) shoe line. This is what catches a
 *     character floating in mid-air or sinking through the floor.
 *
 * Usage:  node scripts/verify-geometry.cjs
 */

const fs = require('fs');
const path = require('path');
const {execFileSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out', 'checks', 'geometry');
const TINT = path.join(ROOT, 'out', 'preview_grid_tint.png');
const TMP_BUNDLE = path.join(ROOT, 'out', '.tmp_storyboard.cjs');

/** Grid layout — must match src/PreviewGrid.tsx. */
const COLS = 3;
const CELL_W = 540;
const CELL_H = 960;
/** A 1080x1920 frame is rendered at 0.5x into a 540x960 cell. */
const TILE_SCALE = CELL_W / 1080;

/** Frame-space safe lines — must match src/components/layouts.ts. */
const SUBTITLE_Y = 1715;
/** Half-height of the subtitle text line (42-54px font, 1.2 line-height). */
const SUBTITLE_HALF = 34;
/** Allowed slack, in frame px, for the feet check (shoe ellipse half-height). */
const FEET_TOLERANCE = 34;

fs.mkdirSync(OUT, {recursive: true});

/* ── load the real storyboard + camera math ───────────────────────────────── */

/**
 * Transpile `src/data/storyboard.ts` to CJS with esbuild and require it, so
 * the gate uses the SAME data the renderer uses. No duplicated scene list.
 */
const loadStoryboard = () => {
  const esbuild = require('esbuild');
  esbuild.buildSync({
    entryPoints: [path.join(ROOT, 'src', 'data', 'storyboard.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: TMP_BUNDLE,
  });
  const mod = require(TMP_BUNDLE);
  fs.unlinkSync(TMP_BUNDLE);
  return mod.storyboard;
};

/**
 * The camera transform, mirroring `src/components/Camera.tsx` EXACTLY.
 * A scene coordinate `sy` maps to frame Y:
 *     frame(sy) = (sy - 960) * scale + 960 - yOffset
 */
const cameraFor = (move, progress, frame) => {
  let scale = 1;
  let x = 0;
  let y = 0;
  if (move.kind === 'push_in' || move.kind === 'pull_out') {
    scale = move.from + (move.to - move.from) * progress;
  } else if (move.kind === 'pan') {
    x = move.fromX + (move.toX - move.fromX) * progress;
  } else if (move.kind === 'shake') {
    const a = Math.min(move.amount, 40);
    x = Math.sin(frame * 1.7) * a + Math.sin(frame * 3.1) * (a * 0.4);
    y = Math.cos(frame * 2.3) * a * 0.7;
    scale = 1.05;
  }
  if (move.kind !== 'shake') {
    x += Math.sin(frame * 0.35) * 3;
    y += Math.cos(frame * 0.28) * 3;
  }
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  x = clamp(x, 40);
  y = clamp(y, 60);
  const finalScale = Math.max(1.0, 1.0 * scale);
  return {
    scale: finalScale,
    x,
    y,
    frameY: (sy) => (sy - 960) * finalScale + 960 - y,
  };
};

/**
 * Replicate `pickCells()` from src/PreviewGrid.tsx: spread the scenes evenly
 * across the timeline, then take the MIDDLE frame of each.
 */
const pickCells = (scenes, fps) => {
  const max = COLS * 3;
  const indices = [];
  for (let k = 0; k < max; k++) {
    indices.push(Math.min(scenes.length - 1, Math.round((k * (scenes.length - 1)) / (max - 1))));
  }
  return indices.map((i) => {
    const scene = scenes[i];
    const startFrame = Math.round(scene.start * fps);
    const dur = Math.round(scene.duration * fps);
    const frame = startFrame + Math.floor(dur / 2);
    const localFrame = Math.max(0, Math.min(dur - 1, frame - startFrame));
    const progress = dur <= 1 ? 0 : Math.min(1, Math.max(0, localFrame / (dur - 1)));
    return {scene, frame, localFrame, progress};
  });
};

/* ── decode helpers ──────────────────────────────────────────────────────── */

const decodeRgb = (file) => {
  const raw = path.join(OUT, '_tmp.raw');
  execFileSync(
    'ffmpeg',
    ['-y', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', raw, '-loglevel', 'error'],
    {cwd: ROOT, shell: true},
  );
  const buf = fs.readFileSync(raw);
  fs.unlinkSync(raw);
  return buf;
};

/**
 * Is this pixel "actor magenta"?
 * The flood filter writes exactly #FF00FF, but the pipeline layers a warm
 * tint (rgba(255,170,80,0.10)) and a vignette on top, so the final colour is
 * shifted. We therefore test a WIDE magenta cone rather than an exact match:
 * r and b must both clearly dominate g.
 */
const isMagenta = (r, g, b) => r > 110 && b > 110 && g < Math.min(r, b) - 45;

/* ── run ─────────────────────────────────────────────────────────────────── */

if (!fs.existsSync(TINT)) {
  console.error(
    '❌ out/preview_grid_tint.png not found.\n' +
      '   Run: npm run check:grid  (it renders both the normal and tinted sheets)\n',
  );
  process.exit(1);
}

const storyboard = loadStoryboard();
const cells = pickCells(storyboard.scenes, storyboard.fps);

console.log('🔍 Geometry gate — measuring real pixels of out/preview_grid_tint.png\n');

const problems = [];
const notes = [];

for (let c = 0; c < cells.length; c++) {
  const {scene, frame, localFrame, progress} = cells[c];
  const col = c % COLS;
  const row = Math.floor(c / 3);

  const cellFile = path.join(OUT, `cell-${c}-${scene.id}.png`);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', TINT, '-vf', `crop=${CELL_W}:${CELL_H}:${col * CELL_W}:${row * CELL_H}`, cellFile, '-loglevel', 'error'],
    {cwd: ROOT, shell: true},
  );

  const buf = decodeRgb(cellFile);
  const px = (x, y) => {
    const i = (y * CELL_W + x) * 3;
    return {r: buf[i], g: buf[i + 1], b: buf[i + 2]};
  };

  const cam = cameraFor(scene.camera, progress, frame);
  const toCellY = (frameY) => Math.round(frameY * TILE_SCALE);

  // Scan once, collect the magenta bounding box and per-row counts.
  let topRow = -1;
  let bottomRow = -1;
  const rowCount = new Array(CELL_H).fill(0);
  for (let y = 0; y < CELL_H; y++) {
    let n = 0;
    for (let x = 0; x < CELL_W; x++) {
      const p = px(x, y);
      if (isMagenta(p.r, p.g, p.b)) n++;
    }
    rowCount[y] = n;
    if (n > 0) {
      if (topRow === -1) topRow = y;
      bottomRow = y;
    }
  }

  if (topRow === -1) {
    notes.push(`${scene.id}: no actor pixels (empty scene) — nothing to check`);
    continue;
  }

  /* CHECK 1 — desk occlusion --------------------------------------------- */
  if (scene.desk) {
    const surfaceFrameY = cam.frameY(1480);
    const surfaceCellY = toCellY(surfaceFrameY);
    let below = 0;
    let lowest = -1;
    for (let y = surfaceCellY + 2; y < CELL_H; y++) {
      if (rowCount[y] > 0) {
        below += rowCount[y];
        if (lowest === -1) lowest = y;
      }
    }
    if (below > 0) {
      problems.push(
        `${scene.id}: ${below} actor pixels BELOW the desk surface ` +
          `(surface at frame Y ${surfaceFrameY.toFixed(0)} after the camera, lowest actor pixel at ` +
          `frame Y ${(lowest / TILE_SCALE).toFixed(0)}) — a character's body is poking through the desk`,
      );
    } else {
      notes.push(
        `${scene.id}: desk occlusion OK — 0 actor pixels below the desk surface ` +
          `(frame Y ${surfaceFrameY.toFixed(0)})`,
      );
    }
  }

  /* CHECK 2 — subtitle clearance ----------------------------------------- */
  const bandTop = toCellY(SUBTITLE_Y - SUBTITLE_HALF);
  const bandBot = toCellY(SUBTITLE_Y + SUBTITLE_HALF);
  let band = 0;
  for (let y = bandTop; y <= bandBot && y < CELL_H; y++) band += rowCount[y];
  if (band > 0) {
    problems.push(
      `${scene.id}: ${band} actor pixels inside the subtitle band ` +
        `(Y ${SUBTITLE_Y - SUBTITLE_HALF}..${SUBTITLE_Y + SUBTITLE_HALF}) — ` +
        `the subtitle overlaps a face, chin or neck`,
    );
  } else {
    notes.push(`${scene.id}: subtitle band clear`);
  }

  /* CHECK 3 — feet on the ground (outdoor scenes only) -------------------- */
  if (!scene.desk) {
    // Every actor in an outdoor layout stands on groundY = 1540; the shoe
    // ellipse extends ~6 rig px below that.
    const shoeFrameY = cam.frameY(1540 + 6);
    const actualFrameY = bottomRow / TILE_SCALE;
    const drift = Math.abs(actualFrameY - shoeFrameY);
    if (drift > FEET_TOLERANCE) {
      problems.push(
        `${scene.id}: the actor's lowest pixel is at frame Y ${actualFrameY.toFixed(0)} but the ` +
          `shoe line is at ${shoeFrameY.toFixed(0)} (drift ${drift.toFixed(0)}px > ${FEET_TOLERANCE}px) — ` +
          `the character is floating or sinking through the floor`,
      );
    } else {
      notes.push(
        `${scene.id}: feet on the ground OK (drift ${drift.toFixed(0)}px, actual ${actualFrameY.toFixed(0)} vs ` +
          `shoe line ${shoeFrameY.toFixed(0)})`,
      );
    }
  }
}

/* ── report ──────────────────────────────────────────────────────────────── */

for (const n of notes) console.log(`   ✅ ${n}`);

if (problems.length > 0) {
  console.error('\n❌ GEOMETRY GATE FAILED:\n');
  for (const p of problems) console.error(`   - ${p}`);
  console.error(
    '\nThe frozen engine should make these impossible. If one fires, the engine\n' +
      'geometry contract was violated — fix src/components/layouts.ts or\n' +
      'src/components/characters/StickActor.tsx, never the storyboard pixels.\n',
  );
  process.exit(1);
}

console.log(`\n✅ Geometry gate passed — ${cells.length} cells checked, 0 violations.\n`);
