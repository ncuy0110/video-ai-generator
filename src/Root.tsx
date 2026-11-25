import React from 'react';
import {Composition} from 'remotion';
import {MainVideo} from './MainVideo';
import {PreviewGrid} from './PreviewGrid';
import {CharacterSheet} from './CharacterSheet';
import {Thumbnail} from './Thumbnail';
import {Thumbnail2} from './Thumbnail2';
import {Thumbnail3} from './Thumbnail3';
import {BackgroundSheet, BACKGROUND_SHEETS} from './BackgroundSheet';
import {FRAME_RATE, CANVAS_W, CANVAS_H} from './types/config';
import {storyboard, TOTAL_DURATION} from './data/storyboard';
import {GRID_W, GRID_H} from './PreviewGrid';

/**
 * Root.tsx — Dynamic Story Entry Point
 *
 * DURATION RULE: MainVideo's durationInFrames comes STRICTLY from the real
 * narration length — `TOTAL_DURATION = Math.ceil((AUDIO_DURATION + TAIL) * FPS)`
 * where AUDIO_DURATION is measured with ffprobe (see src/data/storyboard.ts).
 * NEVER hardcode this number: re-measure the audio and recompute.
 *
 * COMPOSITIONS:
 *  - MainVideo    : the story itself (1080x1920)
 *  - PreviewGrid  : ONE-SHOT QA contact sheet (3x3 grid of representative
 *                   frames). Render it with `npm run check:grid` — it replaces
 *                   the old 6-8 individual `remotion still` calls.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        defaultProps={{storyboard, audioPath: 'audio_banh_mi_mixed.mp3'}}
        durationInFrames={TOTAL_DURATION}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />

      {/* ── ONE-SHOT QA CONTACT SHEET ──────────────────────────────────────
          Renders the middle frame of every scene on a single 1620x2880
          canvas. One command, one PNG, whole-story overview. */}
      <Composition
        id="PreviewGrid"
        component={PreviewGrid}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={GRID_W}
        height={GRID_H}
      />

      {/* ── TINTED CONTACT SHEET — the geometry gate's input ────────────────
          Identical to PreviewGrid, but every actor pixel is painted magenta.
          scripts/verify-geometry.cjs renders THIS and then measures the real
          pixels: no magenta may appear below the desk surface, and none may
          appear in the subtitle band. */}
      <Composition
        id="PreviewGridTint"
        component={PreviewGrid}
        defaultProps={{debugTint: true}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={GRID_W}
        height={GRID_H}
      />

      {/* CharacterSheet — the rig diagnostic grid. Every hair style, outfit,
          pose and expression the storyboard data can express. If a cell here
          looks wrong, the engine is wrong. */}
      <Composition
        id="CharacterSheet"
        component={CharacterSheet}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />

      {/* Thumbnails */}
      <Composition
        id="Thumbnail"
        component={Thumbnail}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
      <Composition
        id="Thumbnail2"
        component={Thumbnail2}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />
      <Composition
        id="Thumbnail3"
        component={Thumbnail3}
        defaultProps={{storyboard}}
        durationInFrames={1}
        fps={FRAME_RATE}
        width={CANVAS_W}
        height={CANVAS_H}
      />

      {/* BackgroundSheet — used by scripts/render-backgrounds.cjs to rasterize
          the five painted 9:16 backdrops into public/backgrounds/*.png */}
      {BACKGROUND_SHEETS.map((b, i) => (
        <Composition
          key={b.name}
          id={`Background-${b.name.replace(/_/g, '-')}`}
          component={BackgroundSheet}
          defaultProps={{index: i}}
          durationInFrames={1}
          fps={FRAME_RATE}
          width={CANVAS_W}
          height={CANVAS_H}
        />
      ))}
    </>
  );
};
