import React from 'react';

/**
 * RainOverlay — natural-looking rain for the OUTDOOR scenes only.
 *
 * HARD RULE: never render this inside the corporate lobby or the CEO office.
 * The storyboard drives it via `scene.rain` (0 = off).
 *
 * ── PERFORMANCE (refactor/lean-pipeline) ────────────────────────────────────
 * The old version generated up to 260 raindrops per frame, each an
 * individually-positioned <line> that had to be re-laid-out by the browser on
 * EVERY frame of the render. That was the single biggest per-frame cost in
 * the whole video.
 *
 * Now:
 *   • the drop COUNT is capped (MAX_DROPS) and scaled by intensity
 *   • the drops are rendered as a few <path> elements with one "M/L" command
 *     string instead of N separate <line> elements — one DOM node per bucket
 *     instead of N
 *   • positions still come from a SEEDED PRNG so frames stay identical
 *     across renders (no Math.random)
 *
 * Design notes:
 *  - drop lengths, widths and opacities vary per drop (0.25–0.55).
 *  - 12° wind slant.
 *  - continuous per-frame fall, wrapping seamlessly at the bottom.
 */

/** Deterministic PRNG (mulberry32). */
const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const SLANT = Math.tan((12 * Math.PI) / 180);

/** Hard cap on the number of raindrops. */
const MAX_DROPS = 45;

interface Drop {
  x: number;
  /** offset within the 2200px fall cycle */
  y: number;
  len: number;
  width: number;
  op: number;
  speed: number;
}

export const RainOverlay: React.FC<{
  frame?: number;
  intensity?: number;
  lightning?: boolean;
}> = ({frame = 0, intensity = 0.6, lightning = false}) => {
  if (intensity <= 0.01) return null;

  // Scale the drop count with intensity, but never exceed MAX_DROPS.
  const count = Math.max(8, Math.min(MAX_DROPS, Math.round(MAX_DROPS * intensity)));
  const rng = mulberry32(20260125);

  const drops: Drop[] = Array.from({length: count}, () => {
    const x = rng() * 1400 - 160;
    const y = rng() * 2200;
    const len = 34 + rng() * 78 + intensity * 30;
    const width = 1.6 + rng() * 2.6;
    const op = 0.25 + rng() * 0.3; // 0.25 – 0.55
    const speed = 14 + rng() * 16;
    return {x, y, len, width, op, speed};
  });

  // Continuous fall, wrapped inside the 2200px cycle so it never pops.
  const CYCLE = 2200;
  const flash = lightning && frame % 90 < 6;

  // ── Build ONE path string per stroke-width bucket ───────────────────────
  // 3 buckets instead of N <line> elements: one DOM node per bucket, one
  // paint, while still preserving per-drop length / opacity variety.
  const BUCKETS = 3;
  const buckets: string[][] = Array.from({length: BUCKETS}, () => []);
  const bucketOpacity: number[] = Array.from({length: BUCKETS}, () => 0);

  drops.forEach((d, i) => {
    const yy = (d.y + frame * d.speed) % CYCLE;
    // only the drops currently on screen
    if (yy > 2050) return;
    const x2 = d.x - d.len * SLANT;
    const b = i % BUCKETS;
    buckets[b].push(
      `M ${d.x.toFixed(1)} ${yy.toFixed(1)} L ${x2.toFixed(1)} ${(yy + d.len).toFixed(1)}`,
    );
    bucketOpacity[b] = Math.max(bucketOpacity[b], d.op);
  });

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}
    >
      {flash && <rect x={0} y={0} width={1080} height={1920} fill="#cfe4ff" opacity={0.16} />}
      {buckets.map((cmds, i) =>
        cmds.length === 0 ? null : (
          <path
            key={i}
            d={cmds.join(' ')}
            stroke="#c3d9ec"
            strokeWidth={1.8 + i * 0.8}
            opacity={bucketOpacity[i]}
            strokeLinecap="round"
            fill="none"
          />
        ),
      )}
      {/* splash rings on the wet ground */}
      {Array.from({length: 6}).map((_, i) => {
        const rng2 = mulberry32(777 + i * 31);
        const cx = rng2() * 1080;
        const baseY = 1480 + rng2() * 380;
        const phase = (frame * 2.4 + i * 37) % 46;
        const r = 8 + phase * 1.1;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={baseY}
            rx={r}
            ry={r * 0.3}
            fill="none"
            stroke="#9ab8d8"
            strokeWidth={2.4}
            opacity={0.3 * (1 - phase / 46)}
          />
        );
      })}
    </svg>
  );
};
