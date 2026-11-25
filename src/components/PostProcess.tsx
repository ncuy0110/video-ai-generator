import React from 'react';

/**
 * PostProcess — cinematic overlay: warm tint, vignette, light grain.
 *
 * ── PERFORMANCE (refactor/lean-pipeline) ────────────────────────────────────
 * The old version rendered the film grain as 300 individual <circle>
 * elements. On a 1080x1920 canvas that is 300 extra DOM nodes re-painted on
 * EVERY frame of the render — pure overhead with no visual benefit.
 *
 * The grain is now a SINGLE <rect> filled with a tiny repeating SVG
 * pattern (defined once in <defs>), which the compositor can tile for free.
 * Same grainy look, 1 node instead of 300.
 *
 * The background's depth-of-field blur lives in `SceneBackground.tsx` and is
 * a STATIC value — it is applied to an <Img> that never changes, so the
 * browser rasterises it once and reuses it. There is no per-frame runtime
 * blur anywhere in the pipeline.
 */
export const PostProcess: React.FC<{mood?: 'warm' | 'cool' | 'night'}> = ({mood = 'cool'}) => {
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {mood === 'warm' && <div style={{position: 'absolute', inset: 0, background: 'rgba(255,170,80,0.10)'}} />}
      {mood === 'night' && <div style={{position: 'absolute', inset: 0, background: 'rgba(10,15,40,0.25)'}} />}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.42) 100%)',
        }}
      />
      {/* ── film grain as ONE tiled pattern instead of 300 circles ─────── */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.05}}>
        <defs>
          <pattern id="ppGrain" width={37} height={41} patternUnits="userSpaceOnUse">
            <circle cx={5} cy={7} r={1.5} fill="#fff" />
            <circle cx={21} cy={19} r={1.5} fill="#000" />
            <circle cx={31} cy={33} r={1.5} fill="#fff" />
            <circle cx={12} cy={29} r={1.5} fill="#000" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#ppGrain)" />
      </svg>
    </div>
  );
};
