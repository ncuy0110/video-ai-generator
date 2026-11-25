import React from 'react';
import type {BanhMiState} from '../../types/storyboard';

/**
 * BanhMi — the hero prop of "Nửa ổ bánh mì".
 *
 * A Vietnamese crusty baguette: golden-brown crust #D49A4A with diagonal score
 * marks, #111111 outline to match the channel's flat-vector aesthetic.
 *
 * STATES:
 *  - 'whole'    : intact loaf (student holds it, 00:03–00:06)
 *  - 'breaking' : split cleanly into two halves with tiny crumb marks (00:09–00:11)
 *  - 'half'     : a single half, ready to be handed over (00:10–00:12)
 *
 * The SVG is authored around the origin so callers can place it with a
 * simple translate + rotate.
 */

const CRUST = '#D49A4A';
const CRUST_DARK = '#A9762F';
const CRUMB = '#F0DCB4';
const OUTLINE = '#111111';

export const BanhMi: React.FC<{
  state?: BanhMiState;
  /** 0..1 — how far the break has progressed (only for 'breaking') */
  breakProgress?: number;
  /** uniform scale */
  scale?: number;
}> = ({state = 'whole', breakProgress = 1, scale = 1}) => {
  const s = scale;
  const gap = state === 'breaking' ? 6 + 14 * breakProgress : 0;

  if (state === 'half') {
    return (
      <g transform={`scale(${s})`}>
        <HalfLoaf offset={0} />
      </g>
    );
  }

  if (state === 'breaking') {
    return (
      <g transform={`scale(${s})`}>
        <HalfLoaf offset={-gap} />
        <HalfLoaf offset={gap} />
        {/* tiny crumb marks falling from the split */}
        {[
          [-8, 34, 2.4],
          [2, 44, 1.8],
          [10, 30, 2.0],
          [-2, 54, 1.4],
        ].map(([dx, dy, r], i) => (
          <circle key={i} cx={dx} cy={dy} r={r} fill={CRUMB} opacity={0.9} />
        ))}
      </g>
    );
  }

  return (
    <g transform={`scale(${s})`}>
      <HalfLoaf offset={0} />
      <HalfLoaf offset={0} mirror />
    </g>
  );
};

/**
 * One half of the loaf, drawn around the origin.
 * `mirror` flips it so two halves form a complete baguette.
 */
const HalfLoaf: React.FC<{offset: number; mirror?: boolean}> = ({offset, mirror}) => {
  const body = (
    <>
      {/* crust */}
      <rect x={-13} y={-56} width={26} height={112} rx={13} fill={CRUST} stroke={OUTLINE} strokeWidth={4} />
      {/* inner crumb face (the cut side) */}
      <path d="M 13 -50 Q 21 0 13 50 Q 6 0 13 -50 Z" fill={CRUMB} opacity={0.95} />
      {/* diagonal score marks */}
      {[-30, -8, 14].map((y) => (
        <line key={y} x1={-10} y1={y} x2={2} y2={y + 14} stroke={CRUST_DARK} strokeWidth={3.5} strokeLinecap="round" />
      ))}
      {/* bottom cut face */}
      <path d="M -13 56 Q 0 62 13 56 Q 0 50 -13 56 Z" fill={CRUMB} opacity={0.9} />
    </>
  );

  return (
    <g transform={`translate(${offset} 0) ${mirror ? 'scale(-1 1)' : ''}`}>{body}</g>
  );
};
