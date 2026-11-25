import React from 'react';
import {Img, staticFile} from 'remotion';
import type {BgKind} from '../../types/storyboard';
import {Background} from './Backgrounds';
import {RENDERED_BACKGROUNDS} from '../../data/background-manifest';

/**
 * Background registry for the "Nửa ổ bánh mì" rebuild.
 *
 * HARD RULE (anti-regression): a missing background asset MUST throw.
 * It must NEVER silently fall back to `repair_shop_night` (the "SỬA XE"
 * repair-shop art) or to any asset from a previous story — that bug is what
 * shipped "SỬA XE" backgrounds into a story about a bánh mì.
 */

// Raster (painted PNG) backgrounds for the current story.
const RASTER_BACKGROUNDS: readonly BgKind[] = [
  'rainy_alley_shelter',
  'city_struggle_rain',
  'corp_lobby_exterior',
  'ceo_office_interior',
  'warm_sunrise_city',
];

const isRaster = (kind: BgKind): boolean => RASTER_BACKGROUNDS.includes(kind);

/**
 * Throws with an actionable message when a requested background has no art.
 * Fail fast during render instead of silently showing the wrong story's set.
 *
 * HARD RULE (anti-regression, SKILL.md Section 5): a missing/unmapped
 * background MUST throw. It must NEVER silently substitute another story's
 * set (repair-shop "SỬA XE", cemetery, village courtyard).
 */
export const assertBackgroundExists = (kind: BgKind): void => {
  if (!isRaster(kind)) {
    // Vector backgrounds are all handled by Backgrounds.tsx — the union type
    // guarantees coverage, so nothing to assert here.
    return;
  }
  // Raster assets resolve at runtime from /public. A missing file would
  // otherwise surface as a 404 + a blank frame, which reads as "the art
  // failed to load" rather than "you forgot to render this background".
  if (!RENDERED_BACKGROUNDS.has(kind)) {
    throw new Error(
      `[SceneBackground] Missing background asset for bg key "${kind}".\n` +
        `Expected: public/backgrounds/${kind}.png\n` +
        `Fix: render it (node scripts/render-backgrounds.cjs) or remove "${kind}" ` +
        `from the storyboard. Never let this scene fall back to another story's set.`,
    );
  }
};

export const SceneBackground: React.FC<{
  name: BgKind;
  mood?: 'warm' | 'cool' | 'night';
  frame: number;
  useRaster?: boolean;
}> = ({name, mood, frame, useRaster = true}) => {
  assertBackgroundExists(name);

  if (useRaster && isRaster(name)) {
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
        <Img
          src={staticFile(`backgrounds/${name}.png`)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            // ── STATIC depth-of-field, NOT a per-frame runtime blur ──────
            // The blur is applied to an <Img> whose source never changes, so
            // the browser rasterises the blurred layer ONCE and reuses it for
            // every frame. A CSS `filter: blur()` on a live layer would be
            // re-evaluated on every frame and was a major render cost.
            filter: 'blur(1.5px)',
            // ≥20% overscan so camera pans can never reveal an edge.
            transform: 'scale(1.2)',
            transformOrigin: '50% 50%',
            willChange: 'transform',
          }}
        />
        {/* A cheap gradient scrim replaces the runtime `saturate()` filter —
            same cinematic feel, zero per-frame filter cost. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(20,26,34,0.16) 0%, rgba(0,0,0,0) 45%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    );
  }

  return <Background kind={name} mood={mood} frame={frame} />;
};
