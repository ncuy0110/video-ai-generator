import React from 'react';

/**
 * RejectionStamps — floating red "TỪ CHỐI" (REJECTED) stamps for the
 * 10-year struggle montage (00:13–00:18).
 *
 * They drift upward and fade, conveying repeated rejections without adding
 * any characters to the frame. Deterministic per-stamp positions so Remotion
 * frames stay stable across renders.
 */

const RED = '#C0392B';
const STAMP_TEXT = 'TỪ CHỐI';

export const RejectionStamps: React.FC<{
  /** global frame — drives the drift */
  frame?: number;
  /** number of stamps on screen */
  count?: number;
}> = ({frame = 0, count = 5}) => {
  // Deterministic pseudo-random layout (no Math.random — Remotion must be
  // reproducible frame by frame).
  const seeds = Array.from({length: count}, (_, i) => ({
    x: 90 + ((i * 197) % 880),
    y0: 700 + ((i * 311) % 620),
    speed: 16 + ((i * 53) % 22),
    rot: -18 + ((i * 71) % 36),
    size: 40 + ((i * 29) % 26),
    phase: (i * 137) % 100,
  }));

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {seeds.map((s, i) => {
        const t = (frame + s.phase) % 150;
        const life = t / 150;
        const y = s.y0 - life * s.speed * 6;
        const opacity = life < 0.12 ? life / 0.12 : life > 0.75 ? (1 - life) / 0.25 : 1;
        if (opacity <= 0.01) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x,
              top: y,
              transform: `rotate(${s.rot}deg) scale(${0.9 + opacity * 0.1})`,
              opacity: opacity * 0.92,
            }}
          >
            <svg width={s.size * 4.6} height={s.size * 1.7} viewBox="0 0 200 74">
              <rect x={6} y={6} width={188} height={62} rx={8} fill="none" stroke={RED} strokeWidth={7} opacity={0.9} />
              <text
                x={100}
                y={47}
                textAnchor="middle"
                fontSize={34}
                fontWeight={900}
                fill={RED}
                fontFamily="'BeVietnamProLocal', 'Be Vietnam Pro', Montserrat, sans-serif"
              >
                {STAMP_TEXT}
              </text>
              {/* ink speckles for a real-stamp feel */}
              <circle cx={22} cy={16} r={2.6} fill={RED} opacity={0.6} />
              <circle cx={176} cy={20} r={2} fill={RED} opacity={0.55} />
              <circle cx={160} cy={58} r={2.4} fill={RED} opacity={0.5} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
