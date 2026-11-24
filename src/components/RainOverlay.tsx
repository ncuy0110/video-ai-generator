import React from 'react';

// Procedural rain: slanted streaks + splash rings + occasional lightning flash.
// Called from SceneRenderer.tsx (every night/rain scene). No existing file serves this.
// Per user overhaul verbatim for video tho-sua-xe.
export const RainOverlay: React.FC<{frame?: number; intensity?: number; lightning?: boolean}> = ({
  frame = 0,
  intensity = 0.6,
  lightning = false,
}) => {
  const count = Math.round(60 + intensity * 120);
  const drops = Array.from({length: count}).map((_, i) => {
    const seedX = (i * 197 + 13) % 1080;
    const speed = 26 + ((i * 37) % 20);
    const y = ((frame * speed + i * 251) % 2100) - 100;
    const len = 70 + ((i * 53) % 60) + intensity * 40;
    const op = 0.18 + intensity * 0.3;
    return {x: seedX, y, len, op};
  });
  const flash = lightning && frame % 90 < 6;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      {flash && <rect x={0} y={0} width={1080} height={1920} fill="#cfe4ff" opacity={0.22} />}
      {drops.map((d, i) => (
        <line key={i} x1={d.x} y1={d.y} x2={d.x - 26} y2={d.y + d.len} stroke="#bcd4ea" strokeWidth={4} opacity={d.op} strokeLinecap="round" />
      ))}
      {Array.from({length: 8}).map((_, i) => {
        const cx = (i * 211 + 60) % 1080;
        const cy = 1560 + ((i * 97) % 260);
        const r = 22 + ((frame * 2 + i * 40) % 40);
        return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.32} fill="none" stroke="#9ab8d8" strokeWidth={3} opacity={0.28} />;
      })}
    </svg>
  );
};
