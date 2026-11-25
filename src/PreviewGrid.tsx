import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SceneRenderer} from './components/SceneRenderer';
import {subtitles} from './data/subtitles';
import {storyboard} from './data/storyboard';
import type {Scene} from './types/storyboard';

/**
 * PreviewGrid — ONE-SHOT QA CONTACT SHEET.
 *
 * WHY THIS EXISTS (refactor/lean-pipeline):
 * The old QA loop ran `npx remotion still` 6–8 times in a row. Each call
 * booted a fresh Chromium, re-bundled the project and paid the startup cost
 * again — several minutes for one story.
 *
 * This composition mounts EVERY representative scene SIMULTANEOUSLY on a
 * single canvas, so ONE `remotion still` call produces the whole contact
 * sheet in a few seconds.
 *
 * WHAT TO CHECK IN THE OUTPUT (one image, `out/preview_grid.png`):
 *   • every character is fully inside the frame, feet on the ground line
 *   • no prop floats near a head — held props are welded to the hand
 *   • in the desk scene, no legs poke below the desk surface
 *   • the subtitle changes from cell to cell and never overlaps a face
 *   • the background art is the right one for each beat
 */

const FPS = storyboard.fps;

/** Grid geometry. */
const COLS = 3;
const ROWS = 3;
const CELL_W = 540;
const CELL_H = 960;
/** Scale of each 1080x1920 cell down to a 540x960 tile (0.5x). */
const TILE_SCALE = CELL_W / 1080;

/** Total canvas of the contact sheet. */
export const GRID_W = COLS * CELL_W;
export const GRID_H = ROWS * CELL_H;

interface Cell {
  scene: Scene;
  /** frame index within the whole composition for this cell */
  frame: number;
  /** timestamp label, e.g. "00:12" */
  label: string;
}

/**
 * Pick the representative frames: the MIDDLE frame of each scene, capped at
 * COLS*ROWS cells. If the story has more scenes than cells, the frames are
 * spread evenly across the timeline so the sheet still covers the whole
 * story rather than only the opening.
 */
const pickCells = (): Cell[] => {
  const scenes = storyboard.scenes;
  const max = COLS * ROWS;
  const total = Math.max(1, scenes.length);

  const indices: number[] = [];
  if (scenes.length <= max) {
    for (let i = 0; i < scenes.length; i++) indices.push(i);
  } else {
    // Spread evenly: pick `max` scenes across the whole timeline.
    for (let k = 0; k < max; k++) {
      indices.push(Math.min(scenes.length - 1, Math.round((k * (scenes.length - 1)) / (max - 1))));
    }
  }

  return indices.map((i) => {
    const scene = scenes[i];
    // The middle frame of the scene, in GLOBAL frames.
    const startFrame = Math.round(scene.start * FPS);
    const dur = Math.round(scene.duration * FPS);
    const frame = startFrame + Math.floor(dur / 2);
    const secs = frame / FPS;
    const mm = Math.floor(secs / 60);
    const ss = Math.floor(secs % 60);
    const label = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    return {scene, frame, label};
  });
};

export const PreviewGrid: React.FC<{debugTint?: boolean}> = ({debugTint = false}) => {
  const cells = pickCells();
  // The global frame of the composition is always 0 — each cell renders its
  // OWN scene at its own frame, so the whole sheet is one still.
  const gridFrame = useCurrentFrame();

  return (
    <AbsoluteFill style={{background: '#0b0d10', width: GRID_W, height: GRID_H}}>
      {cells.map((cell, i) => {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const left = col * CELL_W;
        const top = row * CELL_H;

        // The scene's own local frame within its duration.
        const startFrame = Math.round(cell.scene.start * FPS);
        const dur = Math.round(cell.scene.duration * FPS);
        const localFrame = Math.max(0, Math.min(dur - 1, cell.frame - startFrame));
        const localTime = localFrame / FPS;

        // Which subtitle is showing at this cell's global time?
        const sub = subtitles.find(
          (s) => cell.frame >= s.startFrame && cell.frame < s.startFrame + s.durationFrames,
        );

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left,
              top,
              width: CELL_W,
              height: CELL_H,
              overflow: 'hidden',
              border: '2px solid #2a2f36',
              boxSizing: 'border-box',
            }}
          >
            {/* the scene, scaled down into the cell */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: 1080,
                height: 1920,
                transform: `scale(${TILE_SCALE})`,
                transformOrigin: '0 0',
              }}
            >
              <SceneRenderer
                scene={cell.scene}
                storyboard={storyboard}
                localFrame={localFrame}
                localTime={localTime}
                globalFrame={cell.frame}
                durationFrames={dur}
                debugTint={debugTint}
              />
            </div>

            {/* timestamp badge, top-left of the cell */}
            <div
              style={{
                position: 'absolute',
                left: 8,
                top: 8,
                padding: '3px 9px',
                background: 'rgba(0,0,0,0.78)',
                border: '1px solid #444c55',
                borderRadius: 5,
                color: '#FFD54A',
                fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', monospace",
                fontWeight: 800,
                fontSize: 20,
                letterSpacing: 1,
              }}
            >
              {cell.label}
            </div>

            {/* scene id badge, bottom-left of the cell */}
            <div
              style={{
                position: 'absolute',
                left: 8,
                bottom: 8,
                padding: '3px 9px',
                background: 'rgba(0,0,0,0.78)',
                border: '1px solid #444c55',
                borderRadius: 5,
                color: '#B9C4CF',
                fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', monospace",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {cell.scene.id}
            </div>

            {/* the subtitle visible at this cell's timestamp */}
            {sub && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 6,
                  textAlign: 'center',
                  color: '#FFF',
                  fontFamily: "'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif",
                  fontWeight: 800,
                  fontSize: 19,
                  textShadow:
                    '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 3px 0 #000',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
              >
                {sub.text}
              </div>
            )}
          </div>
        );
      })}
      {/* keep the frame reference alive for lint */}
      <span style={{display: 'none'}}>{gridFrame}</span>
    </AbsoluteFill>
  );
};
